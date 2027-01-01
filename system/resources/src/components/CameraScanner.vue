<template>
  <div class="camera-scanner" role="dialog" aria-modal="true" :aria-label="$t('Scan_Product_Barcode')">
    <div class="camera-scanner__top">
      <div>
        <h3>{{$t('Scan_Product_Barcode')}}</h3>
        <p>{{$t('Scan_Added_Count')}}: {{added}}</p>
      </div>
      <button ref="close" type="button" class="btn btn-light" @click="$emit('close')">{{$t('Close')}}</button>
    </div>

    <div class="camera-scanner__view" :class="note && note.ok ? 'is-added' : note ? 'is-missing' : ''">
      <video ref="video" autoplay muted playsinline></video>
      <div v-show="!problem" class="camera-scanner__frame"></div>
      <div v-if="starting" class="camera-scanner__wait"><span class="spinner spinner-white"></span></div>
    </div>

    <p
      class="camera-scanner__note"
      :class="note ? (note.ok ? 'is-added' : 'is-missing') : problem ? 'is-missing' : ''"
      role="status"
      aria-live="polite"
    >{{(note && note.message) || problem || (starting ? $t('Scan_Starting') : $t('Scan_Help'))}}</p>

    <label v-if="zoom" class="camera-scanner__zoom">
      {{$t('Scan_Zoom')}}
      <input type="range" :min="zoom.min" :max="zoom.max" :step="zoom.step" v-model.number="zoom.value" @input="applyZoom">
    </label>

    <div class="camera-scanner__buttons">
      <button v-if="problem" type="button" class="btn btn-success" @click="start">{{$t('Scan_Try_Again')}}</button>
      <button v-if="hasTorch" type="button" class="btn btn-outline-light" @click="toggleTorch">
        {{torchOn ? $t('Scan_Light_Off') : $t('Scan_Light_On')}}
      </button>
      <button v-if="cameras.length > 1" type="button" class="btn btn-outline-light" @click="nextCamera">{{$t('Scan_Switch_Camera')}}</button>
      <button type="button" class="btn btn-outline-light" :disabled="readingPhoto" @click="$refs.photo.click()">{{$t('Scan_From_Photo')}}</button>
      <input ref="photo" type="file" accept="image/*" capture="environment" class="d-none" @change="readPhoto">
    </div>
  </div>
</template>

<script>
import readerFile from "zxing-wasm/reader/zxing_reader.wasm";
import { barcodeKey } from "../utils/barcode";
import { sharpen } from "../utils/sharpen";

const FORMATS = ["EAN13", "EAN8", "UPCA", "UPCE", "Code128", "Code39", "Code93", "Codabar", "ITF", "QRCode", "DataMatrix"];
const PHONE_FORMATS = ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "code_93", "codabar", "itf", "qr_code", "data_matrix"];

// These carry a strong check of their own, so one reading is enough.
const SURE_FORMATS = ["ean13", "upca", "code128", "qrcode", "datamatrix"];

// Each try looks at the picture in another way: the middle at full detail, everything (also sideways),
// a little out of focus, held at an angle, and white bars on black.
const LOOKS = [
  { width: 1, height: 0.5, size: 1920 },
  { width: 1, height: 1, size: 1280, tryRotate: true },
  { width: 1, height: 0.5, size: 1600, sharpen: true },
  { width: 0.9, height: 0.9, size: 1280, tilt: 45, tryRotate: true },
  { width: 1, height: 1, size: 1920, tryRotate: true, tryInvert: true },
  { width: 1, height: 1, size: 1280, sharpen: true, tryRotate: true }
];

const LEFT_VIEW_AFTER = 1200; // ms without seeing a barcode before the same one counts again
const UNKNOWN_AFTER = 4; // readings before we say that no product has this barcode
const CAMERA_KEY = "pos_scanner_camera";

let reader = null;
const loadReader = () => {
  if (!reader) {
    reader = import(/* webpackChunkName: "barcode_reader" */ "zxing-wasm/reader")
      .then(async zxing => {
        await zxing.prepareZXingModule({ overrides: { locateFile: () => readerFile }, fireImmediately: true });
        return zxing;
      })
      .catch(error => {
        reader = null;
        throw error;
      });
  }
  return reader;
};

const stopStream = stream => stream && stream.getTracks().forEach(track => track.stop());

export default {
  props: {
    // Is there a product with this barcode? ({ text, format }) => Boolean
    isKnown: { type: Function, required: true },
    // Adds the product: async ({ text, format }) => ({ ok, message })
    onScan: { type: Function, required: true },
    // True while the last product is still being added.
    busy: { type: Boolean, default: false }
  },
  data() {
    return {
      starting: false,
      readingPhoto: false,
      problem: "",
      note: null,
      added: 0,
      cameras: [],
      hasTorch: false,
      torchOn: false,
      zoom: null
    };
  },
  created() {
    // Not shown on screen, so not reactive.
    this.seen = {};
    this.knownAt = 0;
    this.turn = 0;
    this.session = 0;
    this.handling = false;
    this.canvas = document.createElement("canvas");
  },
  mounted() {
    this.$refs.close.focus();
    document.addEventListener("visibilitychange", this.onVisibility);
    document.addEventListener("keydown", this.onKey);
    this.start();
  },
  beforeDestroy() {
    document.removeEventListener("visibilitychange", this.onVisibility);
    document.removeEventListener("keydown", this.onKey);
    clearTimeout(this.noteTimer);
    this.stop();
    if (this.sound) this.sound.close().catch(() => {});
  },
  methods: {
    //------------------------------ Camera ------------------------------\\
    async start() {
      this.stop();
      const session = this.session;
      this.problem = "";
      this.note = null;
      this.starting = true;
      try {
        const zxing = loadReader();
        zxing.catch(() => {}); // reported below, after the camera
        const stream = await this.openCamera(this.savedCamera());
        if (session !== this.session) return stopStream(stream);
        await this.show(stream);
        await this.useMainCamera(session);
        if (session !== this.session) return;
        this.phoneReader = await this.openPhoneReader();
        this.zxing = await zxing.catch(error => {
          if (this.phoneReader) return null;
          throw Object.assign(error, { name: "ReaderError" });
        });
        if (session !== this.session) return;
        this.starting = false;
        this.look(session);
      } catch (error) {
        if (session !== this.session) return;
        this.stop();
        this.problem = this.explain(error);
      }
    },

    async openCamera(cameraId) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw Object.assign(new Error(), { name: window.isSecureContext ? "NoCameraSupport" : "NotSecure" });
      }
      const size = { width: { ideal: 1920 }, height: { ideal: 1080 } };
      const wishes = [{ facingMode: { ideal: "environment" }, ...size }, true];
      if (cameraId) wishes.unshift({ deviceId: { exact: cameraId }, ...size });

      let failure;
      for (const video of wishes) {
        try {
          return await navigator.mediaDevices.getUserMedia({ audio: false, video });
        } catch (error) {
          failure = error;
          if (["NotAllowedError", "SecurityError"].includes(error.name)) break;
        }
      }
      throw failure;
    },

    async show(stream) {
      stopStream(this.stream);
      this.stream = stream;
      const video = this.$refs.video;
      video.srcObject = stream;
      await video.play();

      const track = stream.getVideoTracks()[0];
      const abilities = track.getCapabilities ? track.getCapabilities() : {};
      this.torchOn = false;
      this.hasTorch = !!abilities.torch;
      this.zoom =
        abilities.zoom && abilities.zoom.max > abilities.zoom.min
          ? {
              min: abilities.zoom.min,
              max: Math.min(abilities.zoom.max, 6),
              step: abilities.zoom.step || 0.1,
              value: track.getSettings().zoom || abilities.zoom.min
            }
          : null;
      if ((abilities.focusMode || []).includes("continuous")) {
        track.applyConstraints({ advanced: [{ focusMode: "continuous" }] }).catch(() => {});
      }
      const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
      this.cameras = devices.filter(device => device.kind === "videoinput");
    },

    // Android phones often open the wide camera, which cannot focus on a barcode.
    async useMainCamera(session) {
      if (this.savedCamera()) return;
      const main = this.cameras.find(camera => /camera2? 0,? facing back/i.test(camera.label));
      if (!main || main.deviceId === this.currentCamera()) return;
      stopStream(this.stream); // many phones allow only one open camera
      const stream = await this.openCamera(main.deviceId);
      if (session !== this.session) return stopStream(stream);
      await this.show(stream);
    },

    currentCamera() {
      return this.stream ? this.stream.getVideoTracks()[0].getSettings().deviceId : "";
    },

    savedCamera() {
      try {
        return localStorage.getItem(CAMERA_KEY) || "";
      } catch (error) {
        return "";
      }
    },

    nextCamera() {
      const index = this.cameras.findIndex(camera => camera.deviceId === this.currentCamera());
      const next = this.cameras[(index + 1) % this.cameras.length];
      try {
        localStorage.setItem(CAMERA_KEY, next.deviceId);
      } catch (error) {
        // Private windows may not allow saving; the default camera is used then.
      }
      this.start();
    },

    toggleTorch() {
      const track = this.stream.getVideoTracks()[0];
      const torch = !this.torchOn;
      track
        .applyConstraints({ advanced: [{ torch }] })
        .then(() => (this.torchOn = torch))
        .catch(() => (this.hasTorch = false));
    },

    applyZoom() {
      if (!this.stream) return;
      this.stream.getVideoTracks()[0].applyConstraints({ advanced: [{ zoom: this.zoom.value }] }).catch(() => {});
    },

    stop() {
      this.session++;
      clearTimeout(this.timer);
      stopStream(this.stream);
      this.stream = null;
      if (this.$refs.video) this.$refs.video.srcObject = null;
      this.starting = false;
      this.hasTorch = false;
      this.torchOn = false;
      this.zoom = null;
    },

    // A phone stops the camera when it is locked or another app is opened.
    onVisibility() {
      if (document.visibilityState !== "visible" || this.problem || this.starting) return;
      const track = this.stream && this.stream.getVideoTracks()[0];
      if (!track || track.readyState === "ended") this.start();
      else this.$refs.video.play().catch(() => {});
    },

    onKey(event) {
      if (event.key === "Escape") this.$emit("close");
    },

    explain(error) {
      switch (error && error.name) {
        case "NotSecure":
          return this.$t("Scan_Needs_Https");
        case "NotAllowedError":
        case "SecurityError":
          return this.$t("Scan_Camera_Blocked");
        case "NoCameraSupport":
        case "NotFoundError":
        case "OverconstrainedError":
          return this.$t("Scan_No_Camera");
        case "NotReadableError":
        case "AbortError":
          return this.$t("Scan_Camera_Busy");
        case "ReaderError":
          return this.$t("Scan_Reader_Failed");
        default:
          return this.$t("Scan_Camera_Failed");
      }
    },

    //------------------------------ Reading ------------------------------\\
    // Newer phones have a barcode reader built in; it helps with blurred pictures.
    async openPhoneReader() {
      try {
        const formats = (await window.BarcodeDetector.getSupportedFormats()).filter(format => PHONE_FORMATS.includes(format));
        return formats.length ? new window.BarcodeDetector({ formats }) : null;
      } catch (error) {
        return null;
      }
    },

    async look(session) {
      const began = performance.now();
      const video = this.$refs.video;
      if (!this.busy && !this.handling && !this.readingPhoto && video.readyState >= 2 && video.videoWidth) {
        const codes = await this.read(video, video.videoWidth, video.videoHeight, LOOKS[this.turn++ % LOOKS.length]);
        if (session !== this.session) return;
        this.consider(codes);
      }
      const pause = Math.min(200, Math.max(40, (performance.now() - began) / 2));
      this.timer = setTimeout(() => this.look(session), pause);
    },

    async read(picture, width, height, look) {
      if (this.phoneReader) {
        try {
          const codes = await this.phoneReader.detect(picture);
          if (codes.length) {
            return codes.map(code => ({ text: code.rawValue.trim(), format: code.format })).filter(code => code.text);
          }
        } catch (error) {
          if (this.zxing) this.phoneReader = null;
        }
      }
      if (!this.zxing) return [];

      // small webcam pictures are enlarged, big ones made smaller to stay quick
      const scale = Math.min(width < 1000 ? 2 : 1, look.size / Math.max(width * look.width, height * look.height));
      this.canvas.width = Math.round(width * look.width * scale);
      this.canvas.height = Math.round(height * look.height * scale);
      const pen = this.canvas.getContext("2d", { willReadFrequently: true });
      pen.translate(this.canvas.width / 2, this.canvas.height / 2);
      pen.rotate(((look.tilt || 0) * Math.PI) / 180);
      pen.scale(scale, scale);
      pen.drawImage(picture, -width / 2, -height / 2, width, height);
      const image = pen.getImageData(0, 0, this.canvas.width, this.canvas.height);
      if (look.sharpen) sharpen(image);
      try {
        const codes = await this.zxing.readBarcodes(image, {
          formats: FORMATS,
          textMode: "Plain",
          tryHarder: true,
          tryRotate: !!look.tryRotate,
          tryInvert: !!look.tryInvert,
          maxNumberOfSymbols: 8
        });
        return codes.filter(code => code.isValid && code.text).map(code => ({ text: code.text.trim(), format: code.format }));
      } catch (error) {
        return [];
      }
    },

    consider(found) {
      const now = Date.now();
      // website links printed on boxes are not product barcodes
      const codes = found.filter(code => !/^(https?:|www\.)/i.test(code.text) || this.isKnown(code));
      codes.forEach(code => {
        code.key = barcodeKey(code.text);
        const before = this.seen[code.key];
        const stayed = before && now - before.last < LEFT_VIEW_AFTER;
        this.seen[code.key] = { last: now, times: stayed ? before.times + 1 : 1, done: !!stayed && before.done };
      });

      const known = codes.filter(code => this.isKnown(code));
      if (known.length) this.knownAt = now;
      // A box often carries a serial number or QR code next to the product barcode.
      else if (now - this.knownAt < LEFT_VIEW_AFTER) return;
      const waiting = (known.length ? known : codes).filter(code => !this.seen[code.key].done);
      const ready = waiting.find(code => {
        const sure = SURE_FORMATS.includes(code.format.toLowerCase().replace(/[^a-z0-9]/g, ""));
        return this.seen[code.key].times >= (known.length ? (sure ? 1 : 2) : UNKNOWN_AFTER);
      });
      if (ready) this.handOver(ready);
    },

    async handOver(code) {
      this.handling = true;
      try {
        const result = await this.onScan({ text: code.text, format: code.format });
        this.tell(result);
      } catch (error) {
        this.tell({ ok: false, message: this.$t("InvalidData") });
      }
      this.seen[code.key] = { last: Date.now(), times: 1, done: true };
      if (this.isKnown(code)) this.knownAt = Date.now();
      this.handling = false;
    },

    tell(note) {
      if (note.ok) this.added++;
      else this.warnSound();
      if (navigator.vibrate) navigator.vibrate(note.ok ? 100 : [80, 60, 80]);
      this.note = note;
      clearTimeout(this.noteTimer);
      this.noteTimer = setTimeout(() => (this.note = null), note.ok ? 2500 : 4000);
    },

    // The POS beeps when a product is added; a low tone means it was not.
    warnSound() {
      try {
        const Sound = window.AudioContext || window.webkitAudioContext;
        this.sound = this.sound || new Sound();
        const tone = this.sound.createOscillator();
        const volume = this.sound.createGain();
        tone.frequency.value = 220;
        volume.gain.value = 0.15;
        tone.connect(volume).connect(this.sound.destination);
        tone.start();
        tone.stop(this.sound.currentTime + 0.25);
      } catch (error) {
        // No sound on this device; the message is on the screen.
      }
    },

    //------------------------------ Photo instead of live camera ------------------------------\\
    async readPhoto(event) {
      const file = event.target.files[0];
      event.target.value = "";
      if (!file) return;
      this.readingPhoto = true;
      const address = URL.createObjectURL(file);
      try {
        const picture = new Image();
        picture.src = address;
        await picture.decode();
        this.zxing = await loadReader();

        let codes = [];
        const looks = LOOKS.concat({ width: 1, height: 1, size: 2800, tryRotate: true }, { width: 1, height: 1, size: 700, tryRotate: true });
        for (const look of looks) {
          codes = await this.read(picture, picture.naturalWidth, picture.naturalHeight, look);
          if (codes.length) break;
        }
        const code = codes.find(found => this.isKnown(found)) || codes[0];
        if (code) await this.handOver({ ...code, key: barcodeKey(code.text) });
        else this.tell({ ok: false, message: this.$t("Scan_Photo_Empty") });
      } catch (error) {
        this.tell({ ok: false, message: this.$t("Scan_Photo_Empty") });
      } finally {
        URL.revokeObjectURL(address);
        this.readingPhoto = false;
      }
    }
  }
};
</script>

<style scoped>
.camera-scanner {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  color: #fff;
  background: #111;
}

.camera-scanner__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.camera-scanner__top h3,
.camera-scanner__top p {
  margin: 0;
  color: #fff;
}

.camera-scanner__view {
  position: relative;
  flex: 1;
  min-height: 0;
  width: min(100%, 900px);
  margin: 0 auto;
  overflow: hidden;
  border: 4px solid transparent;
  border-radius: 12px;
  background: #000;
}

.camera-scanner__view.is-added {
  border-color: #22c55e;
}

.camera-scanner__view.is-missing {
  border-color: #ef4444;
}

.camera-scanner__view video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.camera-scanner__frame {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(420px, 84%);
  height: min(190px, 50%);
  pointer-events: none;
  border: 3px solid #fff;
  border-radius: 12px;
  transform: translate(-50%, -50%);
}

.camera-scanner__wait {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.camera-scanner__note {
  min-height: 48px;
  margin: 0;
  font-size: 16px;
  text-align: center;
}

.camera-scanner__note.is-added {
  color: #4ade80;
  font-weight: 600;
}

.camera-scanner__note.is-missing {
  color: #fca5a5;
  font-weight: 600;
}

.camera-scanner__zoom {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin: 0;
  color: #fff;
}

.camera-scanner__zoom input {
  width: min(320px, 60%);
}

.camera-scanner__buttons {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}

.camera-scanner__buttons .btn-outline-light {
  color: #fff;
  border-color: #fff;
}
</style>
