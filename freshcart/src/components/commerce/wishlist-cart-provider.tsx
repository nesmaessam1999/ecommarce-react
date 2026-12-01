"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/components/auth/auth-provider";
import type { HomeProduct } from "@/lib/home-data";

const STORAGE_KEY = "freshcart:commerce:v1";

type CartLine = {
  product: HomeProduct;
  quantity: number;
};

type CommerceState = {
  cart: CartLine[];
  wishlist: HomeProduct[];
};

type AccountResource = "cart" | "wishlist";

type ResourceError = {
  message: string;
  status: string;
};

type WishlistCartContextValue = CommerceState & {
  addToCart: (product: HomeProduct, quantity?: number) => void;
  cartCount: number;
  cartError: string | null;
  cartHydrated: boolean;
  isInWishlist: (productId: string) => boolean;
  removeFromCart: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  retryCartSync: () => void;
  retryWishlistSync: () => void;
  setCartQuantity: (productId: string, quantity: number) => void;
  toggleWishlist: (product: HomeProduct) => void;
  wishlistError: string | null;
  wishlistHydrated: boolean;
  clearCart: () => void;
};

const emptyState: CommerceState = { cart: [], wishlist: [] };

const WishlistCartContext = createContext<WishlistCartContextValue | null>(
  null,
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isHomeProduct(value: unknown): value is HomeProduct {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.categoryId === "string" &&
    typeof value.categoryName === "string" &&
    typeof value.imageCover === "string" &&
    typeof value.price === "number" &&
    typeof value.ratingsAverage === "number" &&
    typeof value.ratingsQuantity === "number"
  );
}

function readStoredState(value: unknown): CommerceState {
  if (
    !isRecord(value) ||
    !Array.isArray(value.cart) ||
    !Array.isArray(value.wishlist)
  ) {
    throw new Error("Saved cart and wishlist data has an invalid shape.");
  }

  const cart = value.cart.flatMap((line): CartLine[] => {
    if (
      !isRecord(line) ||
      !isHomeProduct(line.product) ||
      typeof line.quantity !== "number" ||
      !Number.isInteger(line.quantity) ||
      line.quantity < 1
    ) {
      return [];
    }

    return [{ product: line.product, quantity: line.quantity }];
  });
  const wishlist = value.wishlist.filter(isHomeProduct);

  return {
    cart: cart.filter(
      (line, index) =>
        cart.findIndex((candidate) => candidate.product.id === line.product.id) ===
        index,
    ),
    wishlist: wishlist.filter(
      (product, index) =>
        wishlist.findIndex((candidate) => candidate.id === product.id) === index,
    ),
  };
}

function readAccountCart(value: unknown): CartLine[] {
  if (!isRecord(value) || !Array.isArray(value.cart)) {
    throw new Error("The account cart response has an invalid shape.");
  }

  return value.cart.map((line, index) => {
    if (
      !isRecord(line) ||
      !isHomeProduct(line.product) ||
      typeof line.quantity !== "number" ||
      !Number.isInteger(line.quantity) ||
      line.quantity < 1
    ) {
      throw new Error(`The account cart line ${index} has an invalid shape.`);
    }

    return { product: line.product, quantity: line.quantity };
  });
}

function readAccountWishlist(value: unknown): HomeProduct[] {
  if (
    !isRecord(value) ||
    !Array.isArray(value.wishlist) ||
    !value.wishlist.every(isHomeProduct)
  ) {
    throw new Error("The account wishlist response has an invalid shape.");
  }

  return value.wishlist;
}

function readMessage(value: unknown, fallback: string) {
  if (
    isRecord(value) &&
    typeof value.message === "string" &&
    value.message.length > 0
  ) {
    return value.message;
  }

  return fallback;
}

async function requestAccountApi(
  path: string,
  method: string,
  body?: unknown,
  onUnauthorized?: () => Promise<boolean>,
): Promise<unknown> {
  const response = await fetch(path, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    cache: "no-store",
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    if (response.status === 401) {
      await onUnauthorized?.();
    }
    throw new Error(
      readMessage(payload, "Your account cart or wishlist could not be updated."),
    );
  }

  return payload;
}

function readLocalState(): CommerceState {
  try {
    const serialized = window.localStorage.getItem(STORAGE_KEY);
    if (serialized === null) {
      return emptyState;
    }

    return readStoredState(JSON.parse(serialized) as unknown);
  } catch (error) {
    console.error("Could not restore saved cart and wishlist data.", error);
    return emptyState;
  }
}

function getMaximumQuantity(product: HomeProduct) {
  return typeof product.quantity === "number"
    ? Math.max(0, product.quantity)
    : Number.MAX_SAFE_INTEGER;
}

export function WishlistCartProvider({ children }: { children: ReactNode }) {
  const { refresh: refreshAuth, status: authStatus } = useAuth();
  const [guestState, setGuestState] = useState<CommerceState>(emptyState);
  const [accountState, setAccountState] = useState<CommerceState>(emptyState);
  const [guestHydrated, setGuestHydrated] = useState(false);
  const [accountCartHydrated, setAccountCartHydrated] = useState(false);
  const [accountWishlistHydrated, setAccountWishlistHydrated] = useState(false);
  const [cartErrorState, setCartErrorState] = useState<ResourceError | null>(
    null,
  );
  const [wishlistErrorState, setWishlistErrorState] =
    useState<ResourceError | null>(null);
  const accountMutationQueue = useRef<Promise<void>>(Promise.resolve());
  const cartError =
    cartErrorState?.status === authStatus ? cartErrorState.message : null;
  const wishlistError =
    wishlistErrorState?.status === authStatus
      ? wishlistErrorState.message
      : null;
  const updateCartError = useCallback(
    (message: string | null) => {
      setCartErrorState(message ? { message, status: authStatus } : null);
    },
    [authStatus],
  );
  const updateWishlistError = useCallback(
    (message: string | null) => {
      setWishlistErrorState(message ? { message, status: authStatus } : null);
    },
    [authStatus],
  );
  const loadAccountCart = useCallback(
    async () =>
      readAccountCart(
        await requestAccountApi(
          "/api/commerce/cart",
          "GET",
          undefined,
          () => refreshAuth(),
        ),
      ),
    [refreshAuth],
  );
  const loadAccountWishlist = useCallback(
    async () =>
      readAccountWishlist(
        await requestAccountApi(
          "/api/commerce/wishlist",
          "GET",
          undefined,
          () => refreshAuth(),
        ),
      ),
    [refreshAuth],
  );
  const callAccountApi = useCallback(
    (path: string, method: string, body?: unknown) =>
      requestAccountApi(path, method, body, () => refreshAuth()),
    [refreshAuth],
  );

  useEffect(() => {
    let active = true;
    const frame = window.requestAnimationFrame(() => {
      if (!active) {
        return;
      }

      setGuestState(readLocalState());
      setGuestHydrated(true);
    });

    function syncFromStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY && event.key !== null) {
        return;
      }

      if (event.newValue === null) {
        setGuestState(emptyState);
        return;
      }

      try {
        setGuestState(readStoredState(JSON.parse(event.newValue) as unknown));
      } catch (caughtError) {
        console.error("Could not sync saved cart and wishlist data.", caughtError);
      }
    }

    window.addEventListener("storage", syncFromStorage);
    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("storage", syncFromStorage);
    };
  }, []);

  useEffect(() => {
    if (!guestHydrated) {
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(guestState));
    } catch (caughtError) {
      console.error("Could not save cart and wishlist data.", caughtError);
    }
  }, [guestHydrated, guestState]);

  useEffect(() => {
    let active = true;
    const frame = window.requestAnimationFrame(() => {
      if (authStatus === "loading") {
        setAccountCartHydrated(false);
        setAccountWishlistHydrated(false);
        return;
      }

      if (authStatus !== "authenticated") {
        setAccountState(emptyState);
        setAccountCartHydrated(true);
        setAccountWishlistHydrated(true);
        updateCartError(null);
        updateWishlistError(null);
        return;
      }

      setAccountCartHydrated(false);
      setAccountWishlistHydrated(false);
      updateCartError(null);
      updateWishlistError(null);

      void loadAccountCart()
        .then((cart) => {
          if (active) {
            setAccountState((current) => ({ ...current, cart }));
            setAccountCartHydrated(true);
          }
        })
        .catch((caughtError: unknown) => {
          if (active) {
            setAccountState((current) => ({ ...current, cart: [] }));
            setAccountCartHydrated(false);
            updateCartError(
              caughtError instanceof Error
                ? caughtError.message
                : "Could not load your account cart.",
            );
          }
        });

      void loadAccountWishlist()
        .then((wishlist) => {
          if (active) {
            setAccountState((current) => ({ ...current, wishlist }));
            setAccountWishlistHydrated(true);
          }
        })
        .catch((caughtError: unknown) => {
          if (active) {
            setAccountState((current) => ({ ...current, wishlist: [] }));
            setAccountWishlistHydrated(false);
            updateWishlistError(
              caughtError instanceof Error
                ? caughtError.message
                : "Could not load your account wishlist.",
            );
          }
        });
    });

    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
    };
  }, [
    authStatus,
    loadAccountCart,
    loadAccountWishlist,
    updateCartError,
    updateWishlistError,
  ]);

  const runAccountMutation = useCallback(
    (
      request: () => Promise<unknown>,
      section: AccountResource,
    ) => {
      const mutation = accountMutationQueue.current
        .catch(() => undefined)
        .then(async () => {
          const payload = await request();
          if (section === "cart") {
            setAccountState((current) => ({
              ...current,
              cart: readAccountCart(payload),
            }));
            setAccountCartHydrated(true);
            updateCartError(null);
          } else {
            setAccountState((current) => ({
              ...current,
              wishlist: readAccountWishlist(payload),
            }));
            setAccountWishlistHydrated(true);
            updateWishlistError(null);
          }
        });

      accountMutationQueue.current = mutation.catch(
        async (caughtError: unknown) => {
          const mutationMessage =
            caughtError instanceof Error
              ? caughtError.message
              : "Your account cart or wishlist could not be updated.";

          if (section === "cart") {
            updateCartError(mutationMessage);
          } else {
            updateWishlistError(mutationMessage);
          }

          try {
            if (section === "cart") {
              const cart = await loadAccountCart();
              setAccountState((current) => ({ ...current, cart }));
              setAccountCartHydrated(true);
            } else {
              const wishlist = await loadAccountWishlist();
              setAccountState((current) => ({ ...current, wishlist }));
              setAccountWishlistHydrated(true);
            }
          } catch (refreshError) {
            const refreshMessage =
              refreshError instanceof Error
                ? refreshError.message
                : `Could not refresh your account ${section}.`;
            if (section === "cart") {
              setAccountCartHydrated(false);
              updateCartError(refreshMessage);
            } else {
              setAccountWishlistHydrated(false);
              updateWishlistError(refreshMessage);
            }
          }
        },
      );
    },
    [
      loadAccountCart,
      loadAccountWishlist,
      updateCartError,
      updateWishlistError,
    ],
  );

  const retryCartSync = useCallback(() => {
    if (authStatus !== "authenticated") {
      return;
    }

    updateCartError(null);
    setAccountCartHydrated(false);
    void loadAccountCart()
      .then((cart) => {
        setAccountState((current) => ({ ...current, cart }));
        setAccountCartHydrated(true);
      })
      .catch((caughtError: unknown) => {
        setAccountCartHydrated(false);
        updateCartError(
          caughtError instanceof Error
            ? caughtError.message
            : "Could not load your account cart.",
        );
      });
  }, [authStatus, loadAccountCart, updateCartError]);

  const retryWishlistSync = useCallback(() => {
    if (authStatus !== "authenticated") {
      return;
    }

    updateWishlistError(null);
    setAccountWishlistHydrated(false);
    void loadAccountWishlist()
      .then((wishlist) => {
        setAccountState((current) => ({ ...current, wishlist }));
        setAccountWishlistHydrated(true);
      })
      .catch((caughtError: unknown) => {
        setAccountWishlistHydrated(false);
        updateWishlistError(
          caughtError instanceof Error
            ? caughtError.message
            : "Could not load your account wishlist.",
        );
      });
  }, [authStatus, loadAccountWishlist, updateWishlistError]);

  const addToCart = useCallback(
    (product: HomeProduct, requestedQuantity = 1) => {
      const maximum = getMaximumQuantity(product);
      if (maximum < 1 || !Number.isFinite(requestedQuantity)) {
        return;
      }

      const amount = Math.max(1, Math.floor(requestedQuantity));
      if (authStatus !== "authenticated") {
        setGuestState((current) => {
          const existing = current.cart.find(
            (line) => line.product.id === product.id,
          );
          if (!existing) {
            return {
              ...current,
              cart: [
                ...current.cart,
                { product, quantity: Math.min(amount, maximum) },
              ],
            };
          }

          return {
            ...current,
            cart: current.cart.map((line) =>
              line.product.id === product.id
                ? {
                    product,
                    quantity: Math.min(line.quantity + amount, maximum),
                  }
                : line,
            ),
          };
        });
        return;
      }

      const existing = accountState.cart.find(
        (line) => line.product.id === product.id,
      );
      const nextQuantity = Math.min(
        (existing?.quantity ?? 0) + amount,
        maximum,
      );
      setAccountState((current) => ({
        ...current,
        cart: existing
          ? current.cart.map((line) =>
              line.product.id === product.id
                ? { product, quantity: nextQuantity }
                : line,
            )
          : [...current.cart, { product, quantity: nextQuantity }],
      }));

      runAccountMutation(async () => {
        if (!existing) {
          const added = await callAccountApi("/api/commerce/cart", "POST", {
            productId: product.id,
          });
          if (nextQuantity === 1) {
            return added;
          }
        }

        return callAccountApi(
          `/api/commerce/cart/${encodeURIComponent(product.id)}`,
          "PUT",
          { count: nextQuantity },
        );
      }, "cart");
    },
    [accountState.cart, authStatus, callAccountApi, runAccountMutation],
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      if (authStatus !== "authenticated") {
        setGuestState((current) => ({
          ...current,
          cart: current.cart.filter((line) => line.product.id !== productId),
        }));
        return;
      }

      setAccountState((current) => ({
        ...current,
        cart: current.cart.filter((line) => line.product.id !== productId),
      }));
      runAccountMutation(
        () =>
          callAccountApi(
            `/api/commerce/cart/${encodeURIComponent(productId)}`,
            "DELETE",
          ),
        "cart",
      );
    },
    [authStatus, callAccountApi, runAccountMutation],
  );

  const setCartQuantity = useCallback(
    (productId: string, requestedQuantity: number) => {
      if (!Number.isFinite(requestedQuantity)) {
        return;
      }

      const updateState = (current: CommerceState) => ({
        ...current,
        cart: current.cart.map((line) => {
          if (line.product.id !== productId) {
            return line;
          }

          const maximum = getMaximumQuantity(line.product);
          return {
            ...line,
            quantity: Math.min(
              Math.max(1, Math.floor(requestedQuantity)),
              Math.max(1, maximum),
            ),
          };
        }),
      });

      if (authStatus !== "authenticated") {
        setGuestState(updateState);
        return;
      }

      const line = accountState.cart.find(
        (candidate) => candidate.product.id === productId,
      );
      if (!line) {
        return;
      }

      const quantity = Math.min(
        Math.max(1, Math.floor(requestedQuantity)),
        Math.max(1, getMaximumQuantity(line.product)),
      );
      setAccountState(updateState);
      runAccountMutation(
        () =>
          callAccountApi(
            `/api/commerce/cart/${encodeURIComponent(productId)}`,
            "PUT",
            { count: quantity },
          ),
        "cart",
      );
    },
    [accountState.cart, authStatus, callAccountApi, runAccountMutation],
  );

  const clearCart = useCallback(() => {
    if (authStatus !== "authenticated") {
      setGuestState((current) => ({ ...current, cart: [] }));
      return;
    }

    setAccountState((current) => ({ ...current, cart: [] }));
    runAccountMutation(
      () => callAccountApi("/api/commerce/cart", "DELETE"),
      "cart",
    );
  }, [authStatus, callAccountApi, runAccountMutation]);

  const toggleWishlist = useCallback(
    (product: HomeProduct) => {
      if (authStatus !== "authenticated") {
        setGuestState((current) => ({
          ...current,
          wishlist: current.wishlist.some((item) => item.id === product.id)
            ? current.wishlist.filter((item) => item.id !== product.id)
            : [...current.wishlist, product],
        }));
        return;
      }

      const isSaved = accountState.wishlist.some(
        (item) => item.id === product.id,
      );
      setAccountState((current) => ({
        ...current,
        wishlist: isSaved
          ? current.wishlist.filter((item) => item.id !== product.id)
          : [...current.wishlist, product],
      }));
      runAccountMutation(
        () =>
          isSaved
            ? callAccountApi(
                `/api/commerce/wishlist/${encodeURIComponent(product.id)}`,
                "DELETE",
              )
            : callAccountApi("/api/commerce/wishlist", "POST", {
                productId: product.id,
              }),
        "wishlist",
      );
    },
    [accountState.wishlist, authStatus, callAccountApi, runAccountMutation],
  );

  const removeFromWishlist = useCallback(
    (productId: string) => {
      if (authStatus !== "authenticated") {
        setGuestState((current) => ({
          ...current,
          wishlist: current.wishlist.filter((item) => item.id !== productId),
        }));
        return;
      }

      setAccountState((current) => ({
        ...current,
        wishlist: current.wishlist.filter((item) => item.id !== productId),
      }));
      runAccountMutation(
        () =>
          callAccountApi(
            `/api/commerce/wishlist/${encodeURIComponent(productId)}`,
            "DELETE",
          ),
        "wishlist",
      );
    },
    [authStatus, callAccountApi, runAccountMutation],
  );

  const state =
    authStatus === "authenticated" ? accountState : guestState;
  const cartHydrated =
    guestHydrated &&
    authStatus !== "loading" &&
    (authStatus !== "authenticated" || accountCartHydrated);
  const wishlistHydrated =
    guestHydrated &&
    authStatus !== "loading" &&
    (authStatus !== "authenticated" || accountWishlistHydrated);
  const isInWishlist = useCallback(
    (productId: string) =>
      state.wishlist.some((product) => product.id === productId),
    [state.wishlist],
  );

  const cartCount = state.cart.reduce((count, line) => count + line.quantity, 0);
  const notifications = [
    ...(cartError ? [{ resource: "cart" as const, message: cartError }] : []),
    ...(wishlistError
      ? [{ resource: "wishlist" as const, message: wishlistError }]
      : []),
  ];
  const contextValue = useMemo(
    () => ({
      ...state,
      addToCart,
      cartCount,
      clearCart,
      cartError,
      cartHydrated,
      isInWishlist,
      removeFromCart,
      removeFromWishlist,
      retryCartSync,
      retryWishlistSync,
      setCartQuantity,
      toggleWishlist,
      wishlistError,
      wishlistHydrated,
    }),
    [
      addToCart,
      cartCount,
      clearCart,
      cartError,
      cartHydrated,
      isInWishlist,
      removeFromCart,
      removeFromWishlist,
      retryCartSync,
      retryWishlistSync,
      setCartQuantity,
      state,
      toggleWishlist,
      wishlistError,
      wishlistHydrated,
    ],
  );

  return (
    <WishlistCartContext.Provider value={contextValue}>
      {children}
      {notifications.length > 0 ? (
        <div className="fixed bottom-4 right-4 z-[80] flex flex-col gap-3">
          {notifications.map(({ resource, message }) => (
            <div
              className="flex max-w-[min(28rem,calc(100vw-2rem))] items-start gap-3 rounded-xl border border-red-200 bg-white p-4 text-sm text-red-700 shadow-xl"
              key={resource}
              role="alert"
            >
              <p className="flex-1 leading-6">{message}</p>
              {authStatus === "authenticated" ? (
                <button
                  aria-label={`Retry ${resource} sync`}
                  className="shrink-0 font-semibold text-brand-700 underline underline-offset-2"
                  onClick={
                    resource === "cart" ? retryCartSync : retryWishlistSync
                  }
                  type="button"
                >
                  Retry
                </button>
              ) : null}
              <button
                aria-label={`Dismiss ${resource} error`}
                className="shrink-0 text-lg leading-5 text-slate-400 hover:text-slate-700"
                onClick={() =>
                  resource === "cart"
                    ? updateCartError(null)
                    : updateWishlistError(null)
                }
                type="button"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </WishlistCartContext.Provider>
  );
}

export function useWishlistCart() {
  const context = useContext(WishlistCartContext);
  if (!context) {
    throw new Error(
      "useWishlistCart must be used within a WishlistCartProvider.",
    );
  }

  return context;
}
