// Arrange the introductory content for the public homepage.

import { ArrowRight, ShoppingBag, Coffee, Minus, Plus } from "lucide-react";

import { useNavigate } from "react-router-dom";

import Button from "../common/Button";

const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <section className="bg-page">
      <div
        className="page-container
                py-12 sm:py-16 lg:py-24"
      >
        <div
          className="grid grid-cols-1
                    items-center gap-10
                    lg:grid-cols-2 lg:gap-16"
        >
          {/* Hero Content */}

          <div className="order-1 lg:order-2">
            {/* Small Label */}

            <div
              className="mb-5 flex
                            items-center gap-3"
            >
              <span className="h-0.5 w-8 bg-gold" />

              <span
                className="text-xs
                                font-bold uppercase
                                tracking-[0.18em]
                                text-brand-600"
              >
                Shop Management
              </span>
            </div>

            {/* Main Heading */}

            <h1
              className="font-heading
                            text-5xl leading-[1.05]
                            tracking-tight text-heading
                            sm:text-6xl lg:text-7xl"
            >
              Every sale,
              <br />
              <span
                className="italic
                                text-brand-600"
              >
                in seconds.
              </span>
            </h1>

            {/* Description */}

            <p
              className="mt-6 max-w-md
                            text-base leading-7
                            text-muted sm:text-lg"
            >
              Manage daily sales, customer credit, inventory and expenses in one simple place.
            </p>

            {/* Action Buttons */}

            <div
              className="mt-8 flex
                            flex-wrap gap-3"
            >
              <Button variant="primary" onClick={() => navigate("/register")}>
                Get Started
                <ArrowRight size={18} />
              </Button>

              <Button variant="secondary" onClick={() => navigate("/features")}>
                Explore Features
              </Button>
            </div>
          </div>

          {/* Quick Sale Preview */}

          <div
            className="order-2 mx-auto
                        w-full max-w-md lg:order-1"
          >
            <div className="card shadow-sm">
              {/* Card Header */}

              <div
                className="flex items-center
                                justify-between"
              >
                <div
                  className="flex
                                    items-center gap-3"
                >
                  <ShoppingBag size={22} className="text-brand-600" />

                  <h2
                    className="text-xl
                                        font-semibold"
                  >
                    Quick Sale
                  </h2>
                </div>

                <span
                  className="rounded-full
                                    bg-brand-100 px-3 py-1
                                    text-xs font-semibold
                                    text-brand-700"
                >
                  Demo
                </span>
              </div>

              {/* Product */}

              <div className="mt-7">
                <p
                  className="mb-2 text-sm
                                    font-medium text-muted"
                >
                  Product
                </p>

                <div
                  className="flex items-center
                                    gap-3 rounded-lg border
                                    border-border p-3"
                >
                  <Coffee size={20} className="text-brand-600" />

                  <span>Coffee</span>
                </div>
              </div>

              {/* Quantity */}

              <div
                className="mt-5 flex
                                items-center justify-between
                                border-b border-border pb-5"
              >
                <span className="font-medium">Quantity</span>

                <div
                  className="flex
                                    items-center gap-4"
                >
                  <button
                    type="button"
                    disabled
                    aria-label="Decrease quantity"
                    className="flex h-11 w-11
                                            items-center justify-center
                                            rounded-lg bg-brand-100
                                            text-brand-600"
                  >
                    <Minus size={18} />
                  </button>

                  <span className="font-semibold">10</span>

                  <button
                    type="button"
                    disabled
                    aria-label="Increase quantity"
                    className="flex h-11 w-11
                                            items-center justify-center
                                            rounded-lg bg-brand-100
                                            text-brand-600"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </div>

              {/* Payment */}

              <div className="mt-5">
                <p
                  className="mb-2 text-sm
                                    font-medium text-muted"
                >
                  Payment Method
                </p>

                <div
                  className="rounded-lg
                                    border border-border p-3"
                >
                  Cash
                </div>
              </div>

              {/* Total Amount */}

              <div
                className="mt-6 flex
                                items-center justify-between
                                border-t border-border pt-5"
              >
                <span className="font-semibold">Total Amount</span>

                <span
                  className="text-3xl
                                    font-bold text-brand-600"
                >
                  ₹200
                </span>
              </div>

              {/* Demo Button */}

              <div className="mt-6 grid">
                <Button disabled>
                  Record Sample Sale
                  <ArrowRight size={18} />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
