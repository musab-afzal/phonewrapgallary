// Turns the picture grey and makes its edges stronger, so a barcode that is a little out of
// focus (common with laptop webcams) can still be read. Changes the ImageData in place.
export function sharpen(image, reach = 2, amount = 3) {
  const { data, width, height } = image;
  const count = width * height;
  const grey = new Float32Array(count);
  const across = new Float32Array(count);
  const around = new Float32Array(count);

  for (let i = 0, j = 0; i < count; i++, j += 4) {
    grey[i] = data[j] * 0.3 + data[j + 1] * 0.59 + data[j + 2] * 0.11;
  }

  // average of the neighbours, first along the rows and then along the columns
  const average = (from, to, length, lines, step, nextLine) => {
    const last = length - 1;
    for (let line = 0; line < lines; line++) {
      const start = line * nextLine;
      let sum = 0;
      for (let k = -reach; k <= reach; k++) sum += from[start + Math.min(last, Math.max(0, k)) * step];
      for (let k = 0; k < length; k++) {
        to[start + k * step] = sum / (2 * reach + 1);
        sum += from[start + Math.min(last, k + reach + 1) * step] - from[start + Math.max(0, k - reach) * step];
      }
    }
  };
  average(grey, across, width, height, 1, width);
  average(across, around, height, width, width, 1);

  for (let i = 0, j = 0; i < count; i++, j += 4) {
    data[j] = data[j + 1] = data[j + 2] = grey[i] + amount * (grey[i] - around[i]);
  }
  return image;
}
