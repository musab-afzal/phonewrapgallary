import store from "../store";

/**
 * The warehouse every page starts with: the default of System Settings, otherwise the first one
 * (worked out on the server, see App\utils\ShopDefaults). Resolves once the signed-in user is
 * loaded, because a page that is opened directly can be ready before that.
 */
export function defaultWarehouse() {
  const current = () => {
    const user = store.getters.currentUser;
    return user && user.default_warehouse !== undefined ? user.default_warehouse || "" : null;
  };

  return new Promise(resolve => {
    if (current() !== null) {
      resolve(current());
      return;
    }

    const stop = store.watch(current, value => {
      if (value !== null) {
        stop();
        clearTimeout(giveUp);
        resolve(value);
      }
    });
    // never keep a page waiting when the user could not be loaded
    const giveUp = setTimeout(() => {
      stop();
      resolve("");
    }, 8000);
  });
}
