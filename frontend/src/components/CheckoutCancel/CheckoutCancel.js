// CheckoutCancel.jsx
import React from "react";
import { useHistory } from "react-router-dom";
import { Box, Typography, Button } from "@mui/material";
import { motion } from "framer-motion";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

const LiquidBackground = React.memo(() => null);

const GlassPanel = ({ children, sx = {}, ...rest }) => (
  <Box
    sx={(theme) => ({
      ...theme.custom.patterns.surface.raised,
      borderRadius: "var(--radius-panel)",
      ...sx,
    })}
    {...rest}
  >
    {children}
  </Box>
);

export default function CheckoutCancel() {
  const history = useHistory();

  return (
    <Box sx={{
      backgroundColor: "background.default",
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "text.primary",
      position: "relative",
      overflow: "hidden",
      px: 2,
    }}>
      <LiquidBackground />

      <Box sx={{ position: "relative", zIndex: 2, width: "100%", maxWidth: 520 }}>
        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <GlassPanel sx={{ p: { xs: 4, md: 6 }, textAlign: "center" }}>

            {/* Cancel icon */}
            <Box sx={{ display: "inline-flex", mb: 4 }}>
              <Box sx={{
                width: 88, height: 88, borderRadius: "50%",
                background: (theme) => `${theme.palette.primary.main}14`,
                border: (theme) => `1px solid ${theme.palette.primary.main}44`,
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: (theme) => theme.custom.clay.raisedSmall,
              }}>
                <motion.div
                  initial={{ scale: 0, rotate: 20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, duration: 0.5, type: "spring", stiffness: 200 }}
                >
                  <HighlightOffIcon sx={{ fontSize: 48, color: "primary.main" }} />
                </motion.div>
              </Box>
            </Box>

            {/* Heading */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.5 }}
            >
              <Box sx={{ width: 48, height: 3, borderRadius: "2px", bgcolor: "primary.main", mx: "auto", mb: 3, boxShadow: (theme) => theme.custom.effects.glow.rule }} />
              <Typography sx={{
                fontFamily: (theme) => theme.custom.fonts.display,
                fontWeight: 700,
                fontSize: { xs: "1.8rem", md: "2.2rem" },
                color: "text.primary", lineHeight: 1.15, mb: 2,
              }}>
                Payment Canceled
              </Typography>
              <Typography sx={{
                fontFamily: (theme) => theme.custom.fonts.body,
                color: "text.secondary",
                fontSize: "0.95rem", lineHeight: 1.7, mb: 4,
              }}>
                No worries — your cart is still saved. You can return and complete
                your purchase whenever you're ready.
              </Typography>
            </motion.div>

            {/* Return to cart */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <Button
                fullWidth
                variant="contained"
                size="large"
                startIcon={<ShoppingCartIcon />}
                onClick={() => history.push("/cart")}
                sx={{
                  mb: 2,
                  py: 1.8,
                  fontFamily: (theme) => theme.custom.fonts.display,
                  fontWeight: 700,
                  fontSize: "1rem",
                  borderRadius: "var(--radius-md)",
                  background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                  boxShadow: (theme) => theme.custom.clay.raisedSmall,
                  "&:hover": {
                    background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.light}, ${theme.palette.primary.main})`,
                    boxShadow: (theme) => theme.custom.clay.floating,
                    transform: "translateY(-2px)",
                  },
                  transition: "var(--motion-lift)",
                }}
              >
                Return to Cart
              </Button>
            </motion.div>

            {/* Back to shop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
            >
              <Button
                fullWidth
                startIcon={<ArrowBackIcon />}
                onClick={() => history.push("/products")}
                sx={{
                  py: 1.4,
                  fontFamily: (theme) => theme.custom.fonts.body,
                  fontWeight: 600, fontSize: "0.875rem",
                  color: "text.secondary",
                  background: (theme) => theme.custom.clay.surfaceSoft,
                  border: (theme) => theme.custom.clay.border,
                  borderRadius: "var(--radius-md)",
                  transition: "var(--motion-interactive)",
                  "&:hover": {
                    color: "text.primary",
                    borderColor: "primary.main",
                    background: (theme) => `${theme.palette.primary.main}14`,
                  },
                }}
              >
                Back to Collection
              </Button>
            </motion.div>

          </GlassPanel>
        </motion.div>
      </Box>
    </Box>
  );
}
