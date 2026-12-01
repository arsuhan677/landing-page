"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/contexts/CartContext";
import { useCheckoutProduct } from "@/contexts/CheckoutProductContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useAuth } from "@/hooks/useAuth";
import { useCreateOrder } from "@/hooks/useOrders";
import { usePaymentMethods } from "@/hooks/usePaymentMethods";
import { trackPurchase } from "@/lib/facebook-pixel";
import { useShippingMethods } from "@/hooks/useShippingMethods";
import {
  ArrowRight,
  CreditCard,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

interface CheckoutSectionProps {
  prefillProduct?: {
    id: string;
    name: string;
    price: number;
    salePrice?: number | null;
    image: string;
    quantity: number;
    stock: number;
  };
}

export function CheckoutSection({ prefillProduct }: CheckoutSectionProps) {
  const router = useRouter();
  const { items, subtotal, addItem, clearCart, updateQuantity } = useCart();
  const { checkoutProduct, setCheckoutProduct, clearCheckoutProduct } = useCheckoutProduct();
  const { user } = useAuth();
  const { t, formatCurrency, settings } = useSiteSettings();
  const createOrder = useCreateOrder();
  const { data: shippingMethods = [], isLoading: isLoadingMethods } =
    useShippingMethods(true);
  const { data: paymentMethods = [], isLoading: isLoadingPayments } =
    usePaymentMethods(true);

  const sectionRef = useRef<HTMLDivElement>(null);

  const [transactionId, setTransactionId] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    shippingMethodId: "",
    paymentMethodId: "",
  });

  useEffect(() => {
    if (shippingMethods.length > 0 && !formData.shippingMethodId) {
      setFormData((prev) => ({ ...prev, shippingMethodId: shippingMethods[0].id }));
    }
  }, [shippingMethods]);

  useEffect(() => {
    if (paymentMethods.length > 0 && !formData.paymentMethodId) {
      setFormData((prev) => ({ ...prev, paymentMethodId: paymentMethods[0].id }));
    }
  }, [paymentMethods]);

  // Prefill cart from product card "Order Now"
  useEffect(() => {
    if (prefillProduct && items.length === 0 && !checkoutProduct) {
      addItem({
        id: prefillProduct.id,
        name: prefillProduct.name,
        price: prefillProduct.price,
        salePrice: prefillProduct.salePrice ?? undefined,
        image: prefillProduct.image,
        quantity: prefillProduct.quantity,
        stock: prefillProduct.stock,
      });
    }
  }, [prefillProduct, items.length, addItem, checkoutProduct]);

  // Determine active items: checkoutProduct takes priority over cart items
  const activeItems = checkoutProduct ? [checkoutProduct] : items;
  const activeSubtotal = checkoutProduct
    ? (checkoutProduct.salePrice ?? checkoutProduct.price) * checkoutProduct.quantity
    : subtotal;

  const selectedShipping = shippingMethods.find((m) => m.id === formData.shippingMethodId);
  const shippingCost = selectedShipping?.base_rate || 0;
  const total = activeSubtotal + shippingCost;

  const selectedPayment = paymentMethods.find((m) => m.id === formData.paymentMethodId);

  const hasPartial = selectedPayment?.allow_partial_delivery_payment || false;
  let advanceAmount = 0;
  let dueOnDelivery = total;

  if (hasPartial && selectedPayment) {
    if (selectedPayment.partial_type === "delivery_charge") {
      advanceAmount = shippingCost;
    } else if (selectedPayment.partial_type === "fixed_amount") {
      advanceAmount = Math.min(selectedPayment.fixed_partial_amount || 0, total);
    }
    dueOnDelivery = total - advanceAmount;
  }

  const requiresTrxId = selectedPayment?.require_transaction_id || false;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName || !formData.phone || !formData.address) {
      toast.error(t("validation.fillRequired") || "অনুগ্রহ করে সব খালি পূরণ করুন");
      return;
    }

    if (activeItems.length === 0) {
      toast.error(t("validation.cartEmpty") || "কার্ট খালি");
      return;
    }

    if (requiresTrxId && !transactionId.trim()) {
      toast.error("ট্রানজ্যাকশন আইডি প্রয়োজন");
      return;
    }

    const orderNumber = `ORD-${Date.now().toString().slice(-8)}`;

    const partialSnapshot =
      hasPartial && selectedPayment
        ? {
            partial_type: selectedPayment.partial_type,
            fixed_partial_amount: selectedPayment.fixed_partial_amount,
            advance_amount: advanceAmount,
            due_on_delivery: dueOnDelivery,
          }
        : null;

    try {
      const orderResult = await createOrder.mutateAsync({
        order: {
          order_number: orderNumber,
          user_id: user?.id || null,
          customer_name: formData.fullName,
          customer_phone: formData.phone,
          customer_email: null,
          shipping_address: formData.address,
          shipping_city: "-",
          shipping_method: selectedShipping?.name || "Standard",
          shipping_cost: shippingCost,
          payment_method: selectedPayment?.code || "cod",
          subtotal: activeSubtotal,
          total,
          status: "pending",
          notes: null,
          payment_method_id: selectedPayment?.id || null,
          payment_method_name: selectedPayment?.name || "Cash on Delivery",
          payment_status: hasPartial ? "partial_paid" : "unpaid",
          paid_amount: advanceAmount,
          due_amount: dueOnDelivery,
          transaction_id: transactionId.trim() || null,
          partial_rule_snapshot: partialSnapshot,
        },
        items: activeItems.map((item) => {
          const productId =
            item.productId ||
            (item.id.includes("-") && item.variantId
              ? item.id.replace(`-${item.variantId}`, "")
              : item.id);
          return {
            product_id: productId,
            product_name: item.name,
            product_image: item.image,
            quantity: item.quantity,
            price: item.salePrice ?? item.price,
            variant_id: item.variantId || null,
            variant_info: item.variantInfo
              ? JSON.parse(JSON.stringify(item.variantInfo))
              : null,
          };
        }),
      });

      if (orderResult?.id) {
        trackPurchase({
          orderId: orderNumber,
          value: total,
          currency: settings.currency_code,
          contents: activeItems.map((item) => ({
            id:
              item.productId ||
              (item.id.includes("-") && item.variantId
                ? item.id.replace(`-${item.variantId}`, "")
                : item.id),
            quantity: item.quantity,
            item_price: item.salePrice ?? item.price,
          })),
          phone: formData.phone,
        });

        clearCart();
        clearCheckoutProduct();
        router.push(`/order-success?orderId=${orderNumber}`);
      }
    } catch {
      // Error handled by mutation toast
    }
  };

  return (
    <section
      id="checkout"
      ref={sectionRef}
      className="section-padding bg-background"
    >
      <div className="container-shop">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">
              Checkout & Payment
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              ডেলিভারি ঠিকানা এবং পেমেন্ট পদ্ধতি বেছে নিন অর্ডার সম্পন্ন করার জন্য
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-card border border-border/80 rounded-2xl p-6 shadow-xs space-y-5">
                <div className="flex items-center gap-3 border-b border-border/60 pb-4">
                  <div className="w-8 h-8 rounded-xl bg-accent/10 text-accent font-extrabold flex items-center justify-center text-sm border border-accent/20">
                    1
                  </div>
                  <div>
                    <h2 className="font-extrabold text-base text-foreground flex items-center gap-2">
                      <User className="h-4 w-4 text-accent" />
                      <span>Delivery Information</span>
                    </h2>
                    <p className="text-xs text-muted-foreground">ডেলিভারি ঠিকানার তথ্য দিন</p>
                  </div>
                </div>
                <div className="space-y-4 pt-1">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Full Name <span className="text-destructive">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="আপনার পূর্ণ নাম"
                        className="w-full bg-background border border-border/80 rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium text-foreground outline-none focus:border-accent transition-colors"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Phone Number <span className="text-destructive">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="01XXXXXXXXX"
                        className="w-full bg-background border border-border/80 rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium text-foreground outline-none focus:border-accent transition-colors"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Full Address <span className="text-destructive">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                      <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        rows={3}
                        placeholder="পুরো ঠিকানা (বাড়ি, রোড, এলাকা)"
                        className="w-full bg-background border border-border/80 rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium text-foreground outline-none focus:border-accent transition-colors resize-none"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-card border border-border/80 rounded-2xl p-6 shadow-xs space-y-5">
                <div className="flex items-center gap-3 border-b border-border/60 pb-4">
                  <div className="w-8 h-8 rounded-xl bg-accent/10 text-accent font-extrabold flex items-center justify-center text-sm border border-accent/20">
                    2
                  </div>
                  <div>
                    <h2 className="font-extrabold text-base text-foreground flex items-center gap-2">
                      <Truck className="h-4 w-4 text-accent" />
                      <span>Shipping Method</span>
                    </h2>
                    <p className="text-xs text-muted-foreground">ডেলিভারি পদ্ধতি নির্বাচন করুন</p>
                  </div>
                </div>
                {isLoadingMethods ? (
                  <div className="space-y-3">
                    <div className="h-16 w-full rounded-xl bg-secondary/50 animate-pulse" />
                    <div className="h-16 w-full rounded-xl bg-secondary/50 animate-pulse" />
                  </div>
                ) : shippingMethods.length === 0 ? (
                  <p className="text-xs text-muted-foreground">কোনো শিপিং পদ্ধতি উপলব্ধ নেই</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {shippingMethods.map((method) => {
                      const isSelected = formData.shippingMethodId === method.id;
                      return (
                        <label
                          key={method.id}
                          className={`relative flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${isSelected
                              ? "border-accent bg-accent/5 shadow-2xs"
                              : "border-border/80 hover:border-accent/40 bg-background"
                            }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <input
                              type="radio"
                              name="shippingMethodId"
                              value={method.id}
                              checked={isSelected}
                              onChange={handleChange}
                              className="w-4 h-4 text-accent accent-accent"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-sm text-foreground truncate">
                                {method.name}
                              </p>
                              {method.estimated_days && (
                                <p className="text-[11px] text-muted-foreground font-medium">
                                  Est: {method.estimated_days}
                                </p>
                              )}
                            </div>
                          </div>
                          <span className="font-black text-sm text-accent shrink-0 pl-2">
                            {formatCurrency(method.base_rate)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="bg-card border border-border/80 rounded-2xl p-6 shadow-xs space-y-5">
                <div className="flex items-center gap-3 border-b border-border/60 pb-4">
                  <div className="w-8 h-8 rounded-xl bg-accent/10 text-accent font-extrabold flex items-center justify-center text-sm border border-accent/20">
                    3
                  </div>
                  <div>
                    <h2 className="font-extrabold text-base text-foreground flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-accent" />
                      <span>Payment Method</span>
                    </h2>
                    <p className="text-xs text-muted-foreground">পেমেন্ট পদ্ধতি বেছে নিন</p>
                  </div>
                </div>
                {isLoadingPayments ? (
                  <div className="h-20 w-full rounded-xl bg-secondary/50 animate-pulse" />
                ) : paymentMethods.length === 0 ? (
                  <p className="text-xs text-muted-foreground">কোনো পেমেন্ট পদ্ধতি উপলব্ধ নেই</p>
                ) : (
                  <div className="space-y-3 pt-1">
                    {paymentMethods.map((pm) => {
                      const isSelected = formData.paymentMethodId === pm.id;
                      return (
                        <div key={pm.id} className="space-y-2">
                          <label
                            className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${isSelected
                                ? "border-accent bg-accent/5 shadow-2xs"
                                : "border-border/80 hover:border-accent/40 bg-background"
                              }`}
                          >
                            <input
                              type="radio"
                              name="paymentMethodId"
                              value={pm.id}
                              checked={isSelected}
                              onChange={handleChange}
                              className="w-4 h-4 text-accent accent-accent mt-0.5"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <p className="font-bold text-sm text-foreground">{pm.name}</p>
                                {isSelected && (
                                  <Badge className="bg-accent text-accent-foreground text-[10px] px-2 py-0 rounded-full">
                                    Selected
                                  </Badge>
                                )}
                              </div>
                              {pm.description && (
                                <p className="text-xs text-muted-foreground mt-0.5">{pm.description}</p>
                              )}
                            </div>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                )}

                {requiresTrxId && formData.paymentMethodId && (
                  <div className="pt-2 border-t border-border/60">
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Transaction / Reference ID <span className="text-destructive">*</span>
                    </label>
                    <Input
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="ট্রanzAKশন আইডি"
                      className="bg-background border-border/80 rounded-xl"
                      required
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-card border border-border/80 rounded-2xl p-6 shadow-xs sticky top-24 space-y-5">
                <div className="flex items-center justify-between border-b border-border/60 pb-4">
                  <h2 className="font-extrabold text-base text-foreground flex items-center gap-2">
                    <ShoppingBag className="h-4 w-4 text-accent" />
                    <span>Order Summary</span>
                  </h2>
                  <Badge className="bg-secondary text-foreground text-xs font-bold">
                    {activeItems.reduce((sum, item) => sum + item.quantity, 0)} Items
                  </Badge>
                </div>

                <div className="space-y-3 max-h-64 overflow-y-auto pr-1 scrollbar-thin">
                  {activeItems.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <p className="text-sm font-medium">Cart is empty</p>
                      <p className="text-xs mt-1">Add products from home page to see them here</p>
                    </div>
                  ) : (
                    activeItems.map((item) => {
                      const price = item.salePrice ?? item.price;
                      const isCheckoutProduct = checkoutProduct && item.id === checkoutProduct.id;
                      return (
                        <div key={item.id} className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-secondary shrink-0 relative border border-border/60">
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-foreground line-clamp-1">
                              {item.name}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[11px] text-muted-foreground font-medium">
                                Qty:
                              </span>
                              <div className="flex items-center gap-1 border border-border/60 rounded-lg bg-background">
                                <button
                                  type="button"
                                  onClick={() => isCheckoutProduct ? setCheckoutProduct({ ...checkoutProduct!, quantity: Math.max(1, checkoutProduct!.quantity - 1) }) : updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                                  className="w-6 h-6 flex items-center justify-center text-xs hover:bg-muted rounded-l-lg"
                                  aria-label="Decrease quantity"
                                >
                                  −
                                </button>
                                <span className="w-8 text-center text-xs font-bold text-foreground">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => isCheckoutProduct ? setCheckoutProduct({ ...checkoutProduct!, quantity: Math.min(checkoutProduct!.stock, checkoutProduct!.quantity + 1) }) : updateQuantity(item.id, Math.min(item.stock, item.quantity + 1))}
                                  className="w-6 h-6 flex items-center justify-center text-xs hover:bg-muted rounded-r-lg"
                                  aria-label="Increase quantity"
                                >
                                  +
                                </button>
                              </div>
                              <span className="text-[11px] text-muted-foreground font-medium">
                                × {formatCurrency(price)}
                              </span>
                            </div>
                          </div>
                          <span className="text-xs font-bold text-foreground shrink-0">
                            {formatCurrency(price * item.quantity)}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>

                <hr className="border-border/60" />

                <div className="space-y-2.5 text-xs font-medium">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span className="font-bold text-foreground">{formatCurrency(activeSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping Fee ({selectedShipping?.name || "Standard"})</span>
                    <span className="font-bold text-foreground">{formatCurrency(shippingCost)}</span>
                  </div>
                </div>

                <hr className="border-border/60" />

                <div className="flex justify-between items-baseline pt-1">
                  <div>
                    <span className="block font-extrabold text-sm text-foreground">
                      Total Payable
                    </span>
                    <span className="text-[11px] text-muted-foreground font-medium">
                      শিপিং ও ট্যাক্সসহ
                    </span>
                  </div>
                  <span className="text-2xl font-black tracking-tight text-accent">
                    {formatCurrency(total)}
                  </span>
                </div>

                {hasPartial && (
                  <div className="p-3 bg-secondary/50 rounded-xl space-y-1 text-[11px] font-medium border border-border/60">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Advance Pay Now:</span>
                      <span className="font-bold text-accent">{formatCurrency(advanceAmount)}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Due on Delivery:</span>
                      <span className="font-bold text-foreground">{formatCurrency(dueOnDelivery)}</span>
                    </div>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={createOrder.isPending}
                  className="w-full bg-accent text-accent-foreground hover:opacity-90 font-extrabold h-12 rounded-xl text-sm shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {createOrder.isPending ? (
                    <span>অর্ডার প্রসেস হচ্ছে...</span>
                  ) : (
                    <>
                      <span>অর্ডার সম্পন্ন করুন</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>

                <div className="pt-2 border-t border-border/60 space-y-2 text-[11px] text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-accent shrink-0" />
                    <span>নিরাপদ অর্ডার প্লেসমেন্ট</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <PackageCheck className="h-3.5 w-3.5 text-accent shrink-0" />
                    <span>অর্ডার কনফার্মেশন পাঠানো যাবে</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
