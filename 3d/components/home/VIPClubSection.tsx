"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Sparkles, TrendingUp, Check, ArrowRight, ShieldCheck, Copy } from "lucide-react";
import { slideInLeft, slideInRight, VIEWPORT_ONCE } from "@/lib/animations";

export default function VIPClubSection() {
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
    }
  };

  const copyCode = () => {
    try {
      navigator.clipboard.writeText("WELCOME20");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <section
      style={{
        background: "var(--color-background, #ffffff)",
        position: "relative",
      }}
    >
      <div className="container">
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 24,
            background: "linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)",
            border: "1px solid rgba(0, 0, 0, 0.08)",
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.04)",
            margin: "122px auto",
            padding: "122px",
          }}
        >
          {/* Subtle Ambient Glow */}
          <div
            style={{
              position: "absolute",
              top: "-20%",
              right: "-10%",
              width: 450,
              height: 450,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(0, 194, 203, 0.1) 0%, rgba(0, 194, 203, 0) 70%)",
              pointerEvents: "none",
              filter: "blur(30px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "-30%",
              left: "5%",
              width: 380,
              height: 380,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(0, 194, 203, 0.05) 0%, rgba(0, 194, 203, 0) 70%)",
              pointerEvents: "none",
              filter: "blur(40px)",
            }}
          />

          {/* Luxury Watermark Branding */}
          <span
            className="font-display hidden lg:block"
            style={{
              position: "absolute",
              right: -10,
              bottom: -35,
              fontSize: 160,
              lineHeight: 1,
              color: "rgba(0, 0, 0, 0.03)",
              pointerEvents: "none",
              userSelect: "none",
              letterSpacing: "0.08em",
            }}
          >
            KLUB
          </span>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Content Column */}
            <motion.div
              variants={slideInLeft}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="lg:col-span-7 flex flex-col justify-center"
            >
              {/* VIP Pill Badge */}
              <div className="inline-flex items-center gap-2 mb-4 self-start">
                <span
                  style={{
                    background: "rgba(0, 194, 203, 0.1)",
                    border: "1px solid rgba(0, 194, 203, 0.3)",
                    color: "#009aa3",
                    fontSize: 10,
                    fontWeight: 800,
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    padding: "5px 12px",
                    borderRadius: 999,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    boxShadow: "0 2px 10px rgba(0, 194, 203, 0.15)",
                  }}
                >
                  <Sparkles size={11} className="animate-pulse" />
                  VIP Inner Circle
                </span>
              </div>

              {/* Main Headline */}
              <h2
                className="font-display"
                style={{
                  fontSize: "clamp(28px, 4.2vw, 44px)",
                  fontWeight: 900,
                  lineHeight: 1.1,
                  letterSpacing: "-0.02em",
                  color: "#0a1315",
                  marginBottom: 14,
                }}
              >
                FIRST ACCESS. <br />
                <span
                  style={{
                    background: "linear-gradient(90deg, #008f96 0%, #00c2cb 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  NO COMPROMISES.
                </span>
              </h2>

              {/* Description */}
              <p
                style={{
                  fontSize: 14,
                  lineHeight: 1.65,
                  color: "#555e68",
                  maxWidth: 480,
                  marginBottom: 22,
                }}
              >
                Join our private collector list. Get password-protected access to strictly limited capsule drops 1 hour before global public launch, plus an instant 15% discount.
              </p>

              {/* Perks Pills */}
              <div className="flex flex-wrap gap-2.5 sm:gap-3">
                {[
                  { icon: Zap, label: "Secret Drop Pass", highlight: true },
                  { icon: Sparkles, label: "15% Welcome Code" },
                  { icon: TrendingUp, label: "Restock Priority" },
                ].map(({ icon: Icon, label, highlight }) => (
                  <div
                    key={label}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 7,
                      fontSize: 12,
                      fontWeight: 700,
                      color: highlight ? "#008f96" : "#2d3748",
                      background: highlight
                        ? "rgba(0, 194, 203, 0.08)"
                        : "rgba(0, 0, 0, 0.03)",
                      border: highlight
                        ? "1px solid rgba(0, 194, 203, 0.25)"
                        : "1px solid rgba(0, 0, 0, 0.06)",
                      padding: "6px 14px",
                      borderRadius: 999,
                    }}
                  >
                    <Icon size={13} style={{ color: highlight ? "#009aa3" : "#718096" }} />
                    {label}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right Form Card Column */}
            <motion.div
              variants={slideInRight}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="lg:col-span-5"
            >
              <div
                style={{
                  background: "#ffffff",
                  border: "1px solid rgba(0, 0, 0, 0.08)",
                  borderRadius: 18,
                  padding: "24px 20px",
                  boxShadow: "0 10px 30px rgba(0, 0, 0, 0.04)",
                }}
                className="sm:p-7"
              >
                <AnimatePresence mode="wait">
                  {subscribed ? (
                    <motion.div
                      key="subscribed"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                      style={{ textAlign: "center", padding: "10px 4px" }}
                    >
                      <div
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: "50%",
                          background: "var(--color-accent, #00c2cb)",
                          color: "#0a1315",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          margin: "0 auto 16px",
                          boxShadow: "0 4px 16px rgba(0, 194, 203, 0.3)",
                        }}
                      >
                        <Check size={24} strokeWidth={2.5} />
                      </div>
                      <h3
                        style={{
                          fontSize: 18,
                          fontWeight: 800,
                          color: "#0a1315",
                          letterSpacing: "0.04em",
                          marginBottom: 6,
                          textTransform: "uppercase",
                        }}
                      >
                        You're In The Inner Circle
                      </h3>
                      <p
                        style={{
                          fontSize: 13,
                          color: "#64748b",
                          lineHeight: 1.5,
                          marginBottom: 16,
                        }}
                      >
                        Your secret drop access code has been activated. Copy your 15% welcome discount code below:
                      </p>

                      <div
                        style={{
                          background: "#f8fafc",
                          border: "1px dashed rgba(0, 194, 203, 0.6)",
                          borderRadius: 10,
                          padding: "10px 14px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 10,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 14,
                            fontWeight: 800,
                            letterSpacing: "0.12em",
                            color: "#008f96",
                            fontFamily: "monospace",
                          }}
                        >
                          WELCOME20
                        </span>
                        <button
                          onClick={copyCode}
                          style={{
                            background: copied ? "var(--color-accent, #00c2cb)" : "rgba(0, 0, 0, 0.06)",
                            color: copied ? "#0a1315" : "#0a1315",
                            border: "none",
                            padding: "5px 12px",
                            borderRadius: 6,
                            fontSize: 11,
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: 5,
                            transition: "all 0.2s",
                          }}
                        >
                          {copied ? (
                            <>
                              <Check size={12} /> Copied!
                            </>
                          ) : (
                            <>
                              <Copy size={12} /> Copy Code
                            </>
                          )}
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onSubmit={handleSubmit}
                      style={{ display: "flex", flexDirection: "column", gap: 14 }}
                    >
                      <div>
                        <label
                          htmlFor="vip-email"
                          style={{
                            display: "block",
                            fontSize: 11,
                            fontWeight: 700,
                            letterSpacing: "0.08em",
                            textTransform: "uppercase",
                            color: "#475569",
                            marginBottom: 8,
                          }}
                        >
                          Claim Your Access
                        </label>
                        <input
                          id="vip-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter your email address..."
                          style={{
                            width: "100%",
                            background: "#f8fafc",
                            border: "1.5px solid #e2e8f0",
                            borderRadius: 10,
                            color: "#0a1315",
                            fontSize: 14,
                            padding: "13px 16px",
                            outline: "none",
                            transition: "all 0.2s ease",
                          }}
                          onFocus={(e) => {
                            e.currentTarget.style.borderColor = "var(--color-accent, #00c2cb)";
                            e.currentTarget.style.boxShadow = "0 0 0 3px rgba(0, 194, 203, 0.15)";
                          }}
                          onBlur={(e) => {
                            e.currentTarget.style.borderColor = "#e2e8f0";
                            e.currentTarget.style.boxShadow = "none";
                          }}
                        />
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        style={{
                          background: "var(--color-accent, #00c2cb)",
                          color: "#0a1315",
                          border: "none",
                          borderRadius: 10,
                          padding: "14px 20px",
                          fontSize: 13,
                          fontWeight: 800,
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 8,
                          boxShadow: "0 4px 20px rgba(0, 194, 203, 0.25)",
                          transition: "all 0.2s ease",
                        }}
                      >
                        Join The Inner Circle <ArrowRight size={15} strokeWidth={2.5} />
                      </motion.button>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 6,
                          fontSize: 11,
                          color: "#64748b",
                          textAlign: "center",
                          marginTop: 2,
                        }}
                      >
                        <ShieldCheck size={13} style={{ color: "#009aa3" }} />
                        <span>Zero spam. Early drop alerts only. Unsubscribe anytime.</span>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
