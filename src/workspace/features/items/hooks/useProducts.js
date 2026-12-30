// Manage product request state and expose it to the item screens.

import { useState, useEffect, useRef } from "react";

import {
  getAllProducts,
  createProduct,
  createProductWithRecipe,
  updateProduct,
  archiveProduct,
  restoreProduct,
} from "../api/productService.js";

// Extract API error message
function getErrorMessage(error) {
  return error.response?.data?.message || error.message || "Unable to complete the operation";
}

// Product state management
export default function useProducts(businessId) {
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(Boolean(businessId));

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState(null);

  const [refreshVersion, setRefreshVersion] = useState(0);

  const mutationLock = useRef(false);

  const mountedRef = useRef(false);

  // Track component lifecycle
  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Fetch products from backend
  useEffect(() => {
    if (!businessId) {
      return;
    }

    const controller = new AbortController();

    getAllProducts(businessId, {}, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) {
          return;
        }

        if (!Array.isArray(data)) throw new Error("Invalid product list");
        setProducts(data);

        setError(null);
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return;
        }

        setError(getErrorMessage(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    // Cancel obsolete API request
    return () => {
      controller.abort();
    };
  }, [businessId, refreshVersion]);

  // Request a fresh product list
  function refreshProducts() {
    if (!businessId || !mountedRef.current) {
      return;
    }

    setLoading(true);

    setError(null);

    setRefreshVersion((previous) => previous + 1);
  }

  // Common mutation handler
  async function executeMutation(operation) {
    if (!businessId) {
      throw new Error("Select a business first");
    }

    if (mutationLock.current) {
      throw new Error("Another operation is already in progress");
    }

    mutationLock.current = true;

    setSaving(true);

    try {
      const result = await operation();

      if (mountedRef.current) {
        refreshProducts();
      }

      return result;
    } finally {
      mutationLock.current = false;

      if (mountedRef.current) {
        setSaving(false);
      }
    }
  }

  // Create product
  function addProduct(productData, recipe) {
    return executeMutation(() =>
      recipe
        ? createProductWithRecipe(businessId, productData, recipe)
        : createProduct(businessId, productData),
    );
  }

  // Update product
  function editProduct(productId, productData) {
    return executeMutation(() => updateProduct(businessId, productId, productData));
  }

  // Archive product
  function deactivateProduct(productId) {
    return executeMutation(() => archiveProduct(businessId, productId));
  }

  // Restore product
  function activateProduct(productId) {
    return executeMutation(() => restoreProduct(businessId, productId));
  }

  // Expose product state and operations
  return {
    products,

    loading,

    saving,

    error,

    refreshProducts,

    addProduct,

    editProduct,

    deactivateProduct,

    activateProduct,
  };
}
