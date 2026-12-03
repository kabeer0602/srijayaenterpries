"use client";
import { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Heart, ShoppingBag, Eye, Box } from "lucide-react";
import { Product, formatPrice, getDiscountPercent } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import { fadeUp } from "@/lib/animations";

interface ProductCardProps {
  product: Product;
  index?: number;
  variant?: "default" | "compact" | "large";
}

export default function ProductCard({ product, index = 0, variant: _variant = "default" }: ProductCardProps) {
  const { addItem } = useCart();
  const { toggle, isWishlisted } = useWishlist();
  const { user, openAuthModal } = useAuth();
  const [imgIndex, setImgIndex] = useState(0);
  const [adding, setAdding] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isSelected, setIsSelected] = useState(false);
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, opacity: 0 });

  const cardRef = useRef<HTMLDivElement>(null);
  const wishlisted = isWishlisted(product.id);
  const isUserLoggedIn = Boolean(user || (typeof window !== "undefined" && localStorage.getItem("klub_user")));

  // 3D Mouse Parallax values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 22, stiffness: 260, mass: 0.5 };
  const rawRotateX = useTransform(mouseY, [-0.5, 0.5], [8, -8]);
  const rawRotateY = useTransform(mouseX, [-0.5, 0.5], [-8, 8]);
  const rotateX = useSpring(rawRotateX, springConfig);
  const rotateY = useSpring(rawRotateY, springConfig);

  const isActive = isHovered || isSelected;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    // Center offset from -0.5 to 0.5
    mouseX.set(x - 0.5);
    mouseY.set(y - 0.5);

    setGlarePos({
      x: Math.round(x * 100),
      y: Math.round(y * 100),
      opacity: 1,
    });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
    setGlarePos((prev) => ({ ...prev, opacity: 0 }));
  };

  const handleToggleSelect = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsSelected((prev) => !prev);
  };

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isUserLoggedIn) {
      openAuthModal("login");
      return;
    }
    const defaultSize = product.sizes[0] || "M";
    const defaultColor = product.colors[0]?.name || "Default";
    setAdding(true);
    addItem(product, defaultSize, defaultColor);
    await new Promise((r) => setTimeout(r, 800));
    setAdding(false);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isUserLoggedIn) {
      openAuthModal("login");
      return;
    }
    toggle(product.id);
  };

  const price = product.salePrice ?? product.price;
  const discount = product.salePrice ? getDiscountPercent(product.price, product.salePrice) : 0;

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      transition={{ delay: index * 0.07 }}
      className="product-card-wrapper"
      style={{ position: "relative" }}
    >
      {/* 3D Floating Shadow */}
      <motion.div
        animate={{
          scale: isActive ? 1.05 : 0.88,
          opacity: isSelected ? 0.8 : isActive ? 0.6 : 0.2,
          y: isActive ? 8 : 0,
        }}
        transition={{
          duration: 0.35,
          ease: "easeOut",
        }}
        style={{
          position: "absolute",
          bottom: -10,
          left: "8%",
          right: "8%",
          height: 18,
          borderRadius: "50%",
          background: isSelected
            ? "radial-gradient(ellipse, rgba(0, 194, 203, 0.45) 0%, rgba(0, 0, 0, 0.3) 45%, transparent 75%)"
            : "radial-gradient(ellipse, rgba(0, 0, 0, 0.32) 0%, rgba(0, 194, 203, 0.12) 40%, transparent 70%)",
          filter: "blur(9px)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* Main 3D Card Article */}
      <motion.article
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        animate={
          isActive
            ? {
                y: [-5, -13, -6, -11, -5],
                rotateZ: [-0.9, 0.7, -0.5, 0.8, -0.9],
                transition: {
                  y: {
                    repeat: Infinity,
                    repeatType: "reverse",
                    duration: 3.4,
                    ease: "easeInOut",
                  },
                  rotateZ: {
                    repeat: Infinity,
                    repeatType: "reverse",
                    duration: 4.8,
                    ease: "easeInOut",
                  },
                },
              }
            : {
                y: 0,
                rotateZ: 0,
                transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] },
              }
        }
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
          borderRadius: "var(--radius-sm)",
          zIndex: isActive ? 20 : 1,
        }}
        className={`product-card ${isSelected ? "product-card--selected" : ""}`}
      >
        <Link href={`/product/${product.slug}`} style={{ display: "block", textDecoration: "none" }}>
          {/* Card Image */}
          <div
            className="card-image"
            style={{
              position: "relative",
              overflow: "hidden",
              transform: "translateZ(8px)",
              transformStyle: "preserve-3d",
            }}
          >
            <div className="aspect-product" style={{ background: "var(--color-surface)" }}>
              <Image
                src={product.images[imgIndex] || "/images/men-tee.jpg"}
                alt={product.name}
                fill
                style={{ objectFit: "cover" }}
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                onError={() => {}}
              />
            </div>

            {/* Badges (Elevated in 3D) */}
            <div
              style={{
                position: "absolute",
                top: 12,
                left: 12,
                display: "flex",
                flexDirection: "column",
                gap: 6,
                transform: "translateZ(26px)",
                zIndex: 15,
              }}
            >
              {isSelected && (
                <span className="badge-3d-float">
                  ✦ 3D Float
                </span>
              )}
              {product.isNew && <span className="badge badge-new">New</span>}
              {product.salePrice && <span className="badge badge-sale">-{discount}%</span>}
              {product.isBestSeller && !product.isNew && <span className="badge badge-bestseller">Best Seller</span>}
            </div>

            {/* Top Right Action Controls (Wishlist + 3D Select Toggle) */}
            <div
              style={{
                position: "absolute",
                top: 12,
                right: 12,
                display: "flex",
                flexDirection: "column",
                gap: 8,
                transform: "translateZ(32px)",
                zIndex: 20,
              }}
            >
              {/* Wishlist Button */}
              <motion.button
                onClick={handleWishlist}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
                style={{
                  background: "white",
                  border: "none",
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  boxShadow: "var(--shadow-md)",
                  color: wishlisted ? "var(--color-sale)" : "var(--color-muted)",
                  transition: "color 0.2s",
                }}
              >
                <Heart size={16} fill={wishlisted ? "currentColor" : "none"} />
              </motion.button>

              {/* 3D Floating Mode Pin/Toggle */}
              <motion.button
                onClick={handleToggleSelect}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                aria-label={isSelected ? "Unpin 3D floating mode" : "Pin 3D floating mode"}
                title={isSelected ? "3D Float Mode Active — Click to unpin" : "Pin 3D Float Mode"}
                className={`product-card-3d-btn ${isSelected ? "active" : ""}`}
              >
                <Box size={16} />
              </motion.button>
            </div>

            {/* Dynamic 3D Specular Sheen / Light Glare */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                background: `radial-gradient(circle 240px at ${glarePos.x}% ${glarePos.y}%, rgba(255, 255, 255, 0.28), rgba(0, 194, 203, 0.08) 40%, transparent 80%)`,
                opacity: isActive ? glarePos.opacity : 0,
                transition: "opacity 0.3s ease",
                zIndex: 12,
                mixBlendMode: "overlay",
              }}
            />

            {/* Second image on hover */}
            {product.images.length > 1 && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  opacity: 0,
                  transition: "opacity 0.4s ease",
                }}
                onMouseEnter={(e) => {
                  setImgIndex(1);
                  (e.currentTarget as HTMLElement).style.opacity = "1";
                }}
                onMouseLeave={() => setImgIndex(0)}
              >
                <Image
                  src={product.images[1]}
                  alt={`${product.name} alt view`}
                  fill
                  style={{ objectFit: "cover" }}
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
              </div>
            )}

            {/* Actions Bar (Elevated in 3D) */}
            <div
              className="card-actions"
              style={{
                padding: "12px 16px",
                display: "flex",
                gap: 8,
                transform: "translateZ(24px)",
              }}
            >
              <motion.button
                onClick={handleQuickAdd}
                whileTap={{ scale: 0.95 }}
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  padding: "10px",
                  background: adding ? "var(--color-accent)" : "transparent",
                  border: "1px solid rgba(255,255,255,0.3)",
                  color: adding ? "var(--color-text)" : "white",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  fontFamily: "inherit",
                }}
              >
                <ShoppingBag size={14} />
                {adding ? "Added!" : "Quick Add"}
              </motion.button>
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "10px 12px",
                  border: "1px solid rgba(255,255,255,0.3)",
                  color: "white",
                  transition: "all 0.2s",
                }}
                aria-label="Quick view"
              >
                <Eye size={14} />
              </span>
            </div>
          </div>

          {/* Info Section (Elevated in 3D) */}
          <div
            style={{
              padding: "14px 4px 4px",
              transform: "translateZ(16px)",
              transformStyle: "preserve-3d",
            }}
          >
            <p style={{ fontSize: 11, color: "var(--color-muted)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 }}>
              {product.subcategory}
            </p>
            <h3 style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em", marginBottom: 8, lineHeight: 1.3 }}>
              {product.name}
            </h3>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span className={`price ${product.salePrice ? "price-sale" : ""}`}>
                {formatPrice(price)}
              </span>
              {product.salePrice && (
                <span className="price price-original">{formatPrice(product.price)}</span>
              )}
            </div>

            {/* Color swatches */}
            <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
              {product.colors.slice(0, 4).map((color) => (
                <span
                  key={color.name}
                  className="color-swatch"
                  title={color.name}
                  style={{
                    background: color.hex,
                    width: 18,
                    height: 18,
                    border: color.hex === "#ffffff" ? "1px solid var(--color-border)" : "none",
                  }}
                />
              ))}
            </div>
          </div>
        </Link>
      </motion.article>
    </motion.div>
  );
}
