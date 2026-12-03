"use client";
import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Truck,
  ArrowRight,
  Calendar,
  ShoppingBag,
  Search,
  Check,
  Copy,
  FileText,
  ExternalLink,
  ShieldCheck,
  Package,
  MapPin,
  Sparkles,
  CreditCard,
  Clock,
  CheckCircle2,
  Phone,
} from "lucide-react";
import { useAuth, OrderRecord } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { fadeUp, VIEWPORT_ONCE } from "@/lib/animations";

export default function OrdersPage() {
  const { user, orders, openAuthModal } = useAuth();
  const { addItem, openCart } = useCart();

  const [filter, setFilter] = useState<"all" | "active" | "delivered">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [addedItemMap, setAddedItemMap] = useState<Record<string, boolean>>({});

  // Filter orders by status tab and optional search query
  const filteredOrders = orders.filter((o) => {
    // Status tab filter
    if (filter === "active" && o.status === "Delivered") return false;
    if (filter === "delivered" && o.status !== "Delivered") return false;

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchId = o.id.toLowerCase().includes(q);
      const matchTracking = o.trackingNumber?.toLowerCase().includes(q);
      const matchItem = o.items.some((it) => it.product.name.toLowerCase().includes(q));
      const matchCity = o.shippingAddress.city.toLowerCase().includes(q);
      if (!matchId && !matchTracking && !matchItem && !matchCity) return false;
    }
    return true;
  });

  const activeCount = orders.filter((o) => o.status !== "Delivered").length;
  const deliveredCount = orders.filter((o) => o.status === "Delivered").length;
  const totalSpend = orders.reduce((acc, o) => acc + o.total, 0);

  const copyOrderNumber = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleBuyAgain = async (item: OrderRecord["items"][0], itemKey: string) => {
    addItem(item.product, item.size, item.color, item.quantity);
    setAddedItemMap((prev) => ({ ...prev, [itemKey]: true }));
    setTimeout(() => {
      setAddedItemMap((prev) => ({ ...prev, [itemKey]: false }));
      openCart();
    }, 900);
  };

  const handleDownloadInvoice = (order: OrderRecord) => {
    const invoiceText = `
=============================================
KLUB ATELIER — OFFICIAL PURCHASE RECEIPT
=============================================
Order ID: #${order.id}
Date: ${order.date}
Customer: ${order.shippingAddress.firstName} ${order.shippingAddress.lastName}
Shipping Address: ${order.shippingAddress.address}, ${order.shippingAddress.city}, ${order.shippingAddress.zip}, ${order.shippingAddress.country}
Payment Method: ${order.paymentMethod}
Carrier: ${order.carrier} (Tracking: ${order.trackingNumber})
Status: ${order.status}

ITEMS:
${order.items.map((it) => `- ${it.product.name} | Size: ${it.size} | Color: ${it.color} | Qty: ${it.quantity} | $${(it.product.salePrice ?? it.product.price) * it.quantity}`).join("\n")}

Subtotal: $${order.subtotal}
Discount: -$${order.discount}
Shipping: $${order.shipping} (VIP Complimentary)
TOTAL PAID: $${order.total}

Thank you for choosing KLUB. Wear Your Attitude.
=============================================
    `.trim();

    const blob = new Blob([invoiceText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `KLUB-Invoice-${order.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      style={{
        paddingTop: 110,
        paddingBottom: 120,
        background: "var(--color-background)",
        minHeight: "92vh",
      }}
    >
      {/* Broad Responsive Container — Stretches smoothly up to 1360px */}
      <div
        style={{
          width: "100%",
          maxWidth: 1360,
          margin: "0 auto",
          paddingLeft: "clamp(16px, 4vw, 40px)",
          paddingRight: "clamp(16px, 4vw, 40px)",
        }}
      >
        {/* Top Header & VIP Client Title */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 24,
            marginBottom: 36,
            borderBottom: "1px solid var(--color-border)",
            paddingBottom: 28,
          }}
        >
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "4px 14px",
                borderRadius: 999,
                background: "rgba(0, 194, 203, 0.1)",
                border: "1px solid rgba(0, 194, 203, 0.3)",
                marginBottom: 12,
              }}
            >
              <Sparkles size={13} color="var(--color-accent)" />
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "var(--color-accent)",
                }}
              >
                VIP Client Dashboard
              </span>
            </div>

            <h1
              className="font-display"
              style={{
                fontSize: "clamp(34px, 5.2vw, 64px)",
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
                margin: 0,
              }}
            >
              ORDER HISTORY
            </h1>
            <p style={{ color: "var(--color-muted)", marginTop: 8, fontSize: 14 }}>
              {user
                ? `Welcome back, ${user.name} • ${user.membership} Tier Member`
                : "Manage and track all capsule drops associated with your current session."}
            </p>
          </div>

          {/* Quick Actions */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <Link
              href="/track-order"
              className="btn btn-primary"
              style={{
                fontSize: 12,
                padding: "12px 20px",
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Truck size={15} /> Realtime Live Radar
            </Link>
            {!user && (
              <button
                onClick={() => openAuthModal("login")}
                className="btn btn-outline"
                style={{ fontSize: 12, padding: "12px 20px" }}
              >
                Sign In to Sync Account
              </button>
            )}
          </div>
        </motion.div>

        {/* Smart Stats & Quick Overview Ribbon */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 16,
            marginBottom: 32,
          }}
        >
          {/* Stat 1: Total Orders */}
          <div
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-sm)",
              padding: "18px 22px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "var(--color-muted)" }}>
                Total Purchases
              </span>
              <h3 style={{ fontSize: 24, fontWeight: 900, margin: "4px 0 0" }}>
                {orders.length} {orders.length === 1 ? "Order" : "Orders"}
              </h3>
            </div>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                background: "var(--color-background)",
                border: "1px solid var(--color-border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--color-text)",
              }}
            >
              <Package size={20} />
            </div>
          </div>

          {/* Stat 2: Active Shipments */}
          <div
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-sm)",
              padding: "18px 22px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "var(--color-muted)" }}>
                In Transit Shipments
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                <h3 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>{activeCount}</h3>
                {activeCount > 0 && (
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      padding: "2px 8px",
                      borderRadius: 999,
                      background: "rgba(0, 194, 203, 0.15)",
                      color: "var(--color-accent)",
                      border: "1px solid var(--color-accent)",
                      textTransform: "uppercase",
                      animation: "pulse 1.8s infinite",
                    }}
                  >
                    ● Live Air
                  </span>
                )}
              </div>
            </div>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                background: "rgba(0, 194, 203, 0.1)",
                border: "1px solid rgba(0, 194, 203, 0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--color-accent)",
              }}
            >
              <Truck size={20} />
            </div>
          </div>

          {/* Stat 3: Completed Deliveries */}
          <div
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-sm)",
              padding: "18px 22px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "var(--color-muted)" }}>
                Fulfilled Drops
              </span>
              <h3 style={{ fontSize: 24, fontWeight: 900, margin: "4px 0 0" }}>{deliveredCount}</h3>
            </div>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                background: "rgba(16, 185, 129, 0.1)",
                border: "1px solid rgba(16, 185, 129, 0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#10b981",
              }}
            >
              <CheckCircle2 size={20} />
            </div>
          </div>

          {/* Stat 4: Total Portfolio Value */}
          <div
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-sm)",
              padding: "18px 22px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "var(--color-muted)" }}>
                Total Portfolio Value
              </span>
              <h3 style={{ fontSize: 24, fontWeight: 900, margin: "4px 0 0" }}>${totalSpend.toFixed(2)}</h3>
            </div>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                background: "var(--color-background)",
                border: "1px solid var(--color-border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--color-text)",
              }}
            >
              <CreditCard size={20} />
            </div>
          </div>
        </div>

        {/* Smart Filtering & In-Page Search Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 16,
            marginBottom: 28,
          }}
        >
          {/* Status Tabs */}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {[
              { id: "all", label: `All Orders (${orders.length})` },
              { id: "active", label: `In Transit (${activeCount})` },
              { id: "delivered", label: `Completed (${deliveredCount})` },
            ].map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id as any)}
                  style={{
                    padding: "10px 20px",
                    fontSize: 12,
                    fontWeight: 800,
                    letterSpacing: "0.05em",
                    textTransform: "uppercase",
                    border: isActive ? "1px solid var(--color-primary)" : "1px solid var(--color-border)",
                    borderRadius: "var(--radius-sm)",
                    background: isActive ? "var(--color-primary)" : "var(--color-surface)",
                    color: isActive ? "var(--color-text-inverse)" : "var(--color-text)",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  {tab.id === "active" && activeCount > 0 && (
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: isActive ? "#00c2cb" : "var(--color-accent)",
                      }}
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Quick Search within Orders */}
          <div
            style={{
              position: "relative",
              minWidth: 280,
              maxWidth: 380,
              flex: 1,
            }}
          >
            <Search
              size={16}
              style={{
                position: "absolute",
                left: 12,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--color-muted)",
              }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by order #, item name, or tracking..."
              style={{
                width: "100%",
                padding: "10px 14px 10px 36px",
                background: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-sm)",
                fontSize: 13,
                outline: "none",
                fontFamily: "inherit",
                color: "var(--color-text)",
              }}
            />
          </div>
        </div>

        {/* Broad Orders List */}
        {filteredOrders.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            {filteredOrders.map((order, i) => {
              const isDelivered = order.status === "Delivered";

              return (
                <motion.article
                  key={order.id}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={VIEWPORT_ONCE}
                  transition={{ delay: i * 0.08 }}
                  style={{
                    background: "var(--color-surface)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "var(--radius-md)",
                    overflow: "hidden",
                    boxShadow: "0 16px 45px -10px rgba(0,0,0,0.06)",
                  }}
                >
                  {/* Broad Card Header: Order Metadata Bar */}
                  <div
                    style={{
                      padding: "20px 32px",
                      background: "var(--color-background)",
                      borderBottom: "1px solid var(--color-border)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 16,
                    }}
                  >
                    {/* Left: Identity, Dates & Recipient */}
                    <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
                      {/* Order ID Pill */}
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 16, fontWeight: 900, letterSpacing: "-0.01em" }}>
                          #{order.id}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyOrderNumber(order.id)}
                          style={{
                            background: "none",
                            border: "none",
                            padding: 4,
                            cursor: "pointer",
                            color: copiedId === order.id ? "var(--color-accent)" : "var(--color-muted)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                          title="Copy Order ID"
                          aria-label="Copy order ID"
                        >
                          {copiedId === order.id ? <Check size={15} /> : <Copy size={15} />}
                        </button>
                      </div>

                      {/* Placed Date */}
                      <div>
                        <span style={{ fontSize: 10, fontWeight: 700, color: "var(--color-muted)", textTransform: "uppercase", display: "block" }}>
                          Date Placed
                        </span>
                        <span style={{ fontSize: 13, fontWeight: 700 }}>{order.date}</span>
                      </div>

                      {/* Recipient Destination */}
                      <div>
                        <span style={{ fontSize: 10, fontWeight: 700, color: "var(--color-muted)", textTransform: "uppercase", display: "block" }}>
                          Ship To
                        </span>
                        <span style={{ fontSize: 13, fontWeight: 700 }}>
                          {order.shippingAddress.firstName} {order.shippingAddress.lastName} ({order.shippingAddress.city})
                        </span>
                      </div>

                      {/* Payment Method */}
                      <div>
                        <span style={{ fontSize: 10, fontWeight: 700, color: "var(--color-muted)", textTransform: "uppercase", display: "block" }}>
                          Payment
                        </span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--color-muted)" }}>
                          {order.paymentMethod}
                        </span>
                      </div>
                    </div>

                    {/* Right: Status Pill & Total Value */}
                    <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
                      <span
                        style={{
                          padding: "6px 14px",
                          borderRadius: 999,
                          fontSize: 11,
                          fontWeight: 800,
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          background: isDelivered
                            ? "rgba(16, 185, 129, 0.12)"
                            : "rgba(0, 194, 203, 0.15)",
                          color: isDelivered ? "#10b981" : "var(--color-accent)",
                          border: isDelivered
                            ? "1px solid rgba(16, 185, 129, 0.4)"
                            : "1px solid var(--color-accent)",
                        }}
                      >
                        <span
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: "50%",
                            background: isDelivered ? "#10b981" : "var(--color-accent)",
                            animation: isDelivered ? "none" : "pulse 1.6s infinite",
                          }}
                        />
                        {order.status}
                      </span>

                      <div>
                        <span style={{ fontSize: 10, fontWeight: 700, color: "var(--color-muted)", textTransform: "uppercase", display: "block", textAlign: "right" }}>
                          Total Amount
                        </span>
                        <span style={{ fontSize: 18, fontWeight: 900, color: "var(--color-text)" }}>
                          ${order.total.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Broad Card Body: 2 Wide Balanced Sections */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
                      gap: 0,
                    }}
                  >
                    {/* LEFT SECTION: Items Breakdown */}
                    <div
                      style={{
                        padding: "32px 32px 32px",
                        borderRight: "1px solid var(--color-border)",
                        display: "flex",
                        flexDirection: "column",
                        gap: 20,
                      }}
                    >
                      <h4
                        style={{
                          fontSize: 11,
                          fontWeight: 800,
                          letterSpacing: "0.1em",
                          textTransform: "uppercase",
                          color: "var(--color-muted)",
                          margin: 0,
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <Package size={14} color="var(--color-accent)" />
                        Package Contents ({order.items.length} {order.items.length === 1 ? "Item" : "Items"})
                      </h4>

                      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        {order.items.map((item, idx) => {
                          const itemKey = `${order.id}-${idx}`;
                          const isAdded = Boolean(addedItemMap[itemKey]);

                          return (
                            <div
                              key={idx}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                flexWrap: "wrap",
                                gap: 16,
                                background: "var(--color-background)",
                                padding: "14px 18px",
                                borderRadius: "var(--radius-sm)",
                                border: "1px solid var(--color-border)",
                              }}
                            >
                              {/* Thumbnail & Title */}
                              <div style={{ display: "flex", alignItems: "center", gap: 16, minWidth: 220, flex: 1 }}>
                                <div
                                  style={{
                                    position: "relative",
                                    width: 72,
                                    height: 88,
                                    borderRadius: 4,
                                    overflow: "hidden",
                                    background: "var(--color-surface-2)",
                                    flexShrink: 0,
                                  }}
                                >
                                  <Image
                                    src={item.product.images[0] || "/images/men-tee.jpg"}
                                    alt={item.product.name}
                                    fill
                                    style={{ objectFit: "cover" }}
                                    sizes="72px"
                                  />
                                </div>
                                <div>
                                  <Link
                                    href={`/product/${item.product.slug}`}
                                    style={{
                                      fontSize: 15,
                                      fontWeight: 800,
                                      color: "var(--color-text)",
                                      textDecoration: "none",
                                      display: "inline-block",
                                      marginBottom: 4,
                                    }}
                                  >
                                    {item.product.name}
                                  </Link>
                                  <p style={{ fontSize: 12, color: "var(--color-muted)", margin: 0 }}>
                                    Size: <strong>{item.size}</strong> • Color: <strong>{item.color}</strong> • Qty: <strong>{item.quantity}</strong>
                                  </p>
                                  <span
                                    style={{
                                      fontSize: 10,
                                      fontWeight: 700,
                                      color: "var(--color-accent)",
                                      textTransform: "uppercase",
                                      display: "inline-block",
                                      marginTop: 4,
                                    }}
                                  >
                                    SKU: KLB-{item.product.id.toUpperCase()}
                                  </span>
                                </div>
                              </div>

                              {/* Price & Smart Reorder Action */}
                              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                                <span style={{ fontSize: 15, fontWeight: 900 }}>
                                  ${(item.product.salePrice ?? item.product.price) * item.quantity}
                                </span>

                                <button
                                  type="button"
                                  onClick={() => handleBuyAgain(item, itemKey)}
                                  disabled={isAdded}
                                  style={{
                                    padding: "8px 16px",
                                    fontSize: 11,
                                    fontWeight: 800,
                                    letterSpacing: "0.06em",
                                    textTransform: "uppercase",
                                    borderRadius: "var(--radius-sm)",
                                    border: isAdded ? "1px solid var(--color-accent)" : "1px solid var(--color-border)",
                                    background: isAdded ? "var(--color-accent)" : "var(--color-surface)",
                                    color: isAdded ? "#000000" : "var(--color-text)",
                                    cursor: isAdded ? "default" : "pointer",
                                    transition: "all 0.2s ease",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 6,
                                  }}
                                >
                                  {isAdded ? (
                                    <>
                                      <Check size={13} /> Added!
                                    </>
                                  ) : (
                                    <>
                                      <ShoppingBag size={13} /> Buy Again
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* RIGHT SECTION: Mini Logistics Telematics & Realtime Tracker */}
                    <div
                      style={{
                        padding: "32px 32px 32px",
                        background: "var(--color-background)",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 24,
                      }}
                    >
                      <div>
                        <h4
                          style={{
                            fontSize: 11,
                            fontWeight: 800,
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                            color: "var(--color-muted)",
                            margin: "0 0 16px",
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <Truck size={14} color="var(--color-accent)" />
                          Carrier Telematics & Tracking
                        </h4>

                        {/* Logistics Box */}
                        <div
                          style={{
                            background: "var(--color-surface)",
                            border: "1px solid var(--color-border)",
                            borderRadius: "var(--radius-sm)",
                            padding: "18px 20px",
                            marginBottom: 16,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              flexWrap: "wrap",
                              gap: 12,
                              marginBottom: 14,
                            }}
                          >
                            <div>
                              <span style={{ fontSize: 10, color: "var(--color-muted)", textTransform: "uppercase", fontWeight: 700, display: "block" }}>
                                Carrier Service
                              </span>
                              <span style={{ fontSize: 13, fontWeight: 800 }}>{order.carrier}</span>
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <span style={{ fontSize: 10, color: "var(--color-muted)", textTransform: "uppercase", fontWeight: 700, display: "block" }}>
                                Tracking Code
                              </span>
                              <span style={{ fontSize: 13, fontWeight: 800, fontFamily: "monospace" }}>
                                {order.trackingNumber}
                              </span>
                            </div>
                          </div>

                          {/* Mini Progress Bar */}
                          <div style={{ marginBottom: 12 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 700, color: "var(--color-muted)", marginBottom: 6 }}>
                              <span>Confirmed</span>
                              <span>Atelier Packed</span>
                              <span>In Transit</span>
                              <span style={{ color: isDelivered ? "#10b981" : "var(--color-accent)" }}>
                                {isDelivered ? "Delivered" : "Out for Delivery"}
                              </span>
                            </div>
                            <div style={{ height: 4, background: "var(--color-border)", borderRadius: 2, overflow: "hidden" }}>
                              <div
                                style={{
                                  height: "100%",
                                  width: isDelivered ? "100%" : "75%",
                                  background: isDelivered
                                    ? "#10b981"
                                    : "linear-gradient(90deg, var(--color-accent), #00e5ff)",
                                }}
                              />
                            </div>
                          </div>

                          {/* Delivery Schedule notice */}
                          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--color-muted)" }}>
                            <Calendar size={14} color="var(--color-accent)" />
                            <span>
                              {isDelivered ? (
                                <>Delivered on <strong>{order.estimatedDelivery}</strong></>
                              ) : (
                                <>Estimated Doorstep Drop: <strong>{order.estimatedDelivery}</strong></>
                              )}
                            </span>
                          </div>
                        </div>

                        {/* Direct GPS Radar Link */}
                        <Link
                          href={`/track-order?id=${order.id}`}
                          className="btn btn-primary"
                          style={{
                            width: "100%",
                            padding: "12px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 8,
                            fontSize: 12,
                            fontWeight: 800,
                            letterSpacing: "0.06em",
                            borderRadius: "var(--radius-sm)",
                            textDecoration: "none",
                          }}
                        >
                          <Truck size={15} />
                          Live Realtime Radar Tracking <ArrowRight size={14} />
                        </Link>
                      </div>

                      {/* Security Guarantee Strip */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          fontSize: 11,
                          color: "var(--color-muted)",
                          borderTop: "1px solid var(--color-border)",
                          paddingTop: 14,
                        }}
                      >
                        <ShieldCheck size={16} color="var(--color-accent)" style={{ flexShrink: 0 }} />
                        <span>KLUB 100% Transit Guarantee • Free Reshipment Protection</span>
                      </div>
                    </div>
                  </div>

                  {/* Broad Card Footer */}
                  <div
                    style={{
                      padding: "16px 32px",
                      background: "var(--color-background)",
                      borderTop: "1px solid var(--color-border)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 12,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 12, color: "var(--color-muted)" }}>
                        {order.items.reduce((acc, it) => acc + it.quantity, 0)} items total • Shipped in custom luxury box
                      </span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                      <button
                        type="button"
                        onClick={() => handleDownloadInvoice(order)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "var(--color-text)",
                          fontSize: 12,
                          fontWeight: 700,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          cursor: "pointer",
                          padding: 4,
                        }}
                      >
                        <FileText size={14} /> Download Receipt
                      </button>

                      <Link
                        href="/contact"
                        style={{
                          color: "var(--color-muted)",
                          fontSize: 12,
                          fontWeight: 700,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          textDecoration: "none",
                        }}
                      >
                        Need Support? <ExternalLink size={12} />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : (
          /* Empty / No Result State */
          <div
            style={{
              textAlign: "center",
              padding: "80px 24px",
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-md)",
              boxShadow: "0 12px 40px rgba(0,0,0,0.06)",
              maxWidth: 760,
              margin: "0 auto",
            }}
          >
            <ShoppingBag size={48} style={{ color: "var(--color-muted)", margin: "0 auto 16px" }} />
            <h3 style={{ fontSize: 24, fontWeight: 900, marginBottom: 8 }}>No Orders Found</h3>
            <p style={{ color: "var(--color-muted)", maxWidth: 440, margin: "0 auto 24px", fontSize: 14, lineHeight: 1.6 }}>
              {searchQuery
                ? `No orders matching "${searchQuery}". Try clearing your search or switching filter tabs.`
                : "You don't have any past orders under this category yet. Explore the latest capsule drops and start your collection."}
            </p>
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="btn btn-outline"
                style={{ padding: "12px 24px", fontSize: 13 }}
              >
                Clear Search Query
              </button>
            ) : (
              <Link href="/search" className="btn btn-primary" style={{ padding: "12px 28px", fontSize: 13 }}>
                Explore New Drops <ArrowRight size={16} />
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
