const getFeatureFlags = () => window.appFeatures || {};

const setFeatureFlags = features => {
  window.appFeatures = features || {};
};

const featureEnabled = feature => {
  const value = feature.split(".").reduce((features, key) => {
    if (features && Object.prototype.hasOwnProperty.call(features, key)) {
      return features[key];
    }

    return false;
  }, getFeatureFlags());

  return value === true;
};

export { featureEnabled, getFeatureFlags, setFeatureFlags };
