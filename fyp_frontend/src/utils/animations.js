// Optimized animation configurations for better performance

// Viewport settings for scroll animations
export const optimizedViewport = {
  once: true,
  amount: 0.2, // Trigger when 20% visible
  margin: "0px 0px -100px 0px" // Start animation 100px before element enters view
};

// Reduced motion variants
export const fadeInUp = {
  hidden: { 
    opacity: 0, 
    y: 20,
  },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut"
    }
  }
};

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: "easeOut"
    }
  }
};

export const scaleIn = {
  hidden: { 
    opacity: 0, 
    scale: 0.95
  },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: {
      duration: 0.3,
      ease: "easeOut"
    }
  }
};

export const slideInLeft = {
  hidden: { 
    opacity: 0, 
    x: -20
  },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut"
    }
  }
};

export const slideInRight = {
  hidden: { 
    opacity: 0, 
    x: 20
  },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut"
    }
  }
};

// Stagger container for lists
export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05, // Reduced from 0.1 for smoother appearance
      delayChildren: 0.1
    }
  }
};

// Hover animations (use sparingly)
export const hoverScale = {
  scale: 1.02,
  transition: {
    duration: 0.2,
    ease: "easeOut"
  }
};

export const hoverLift = {
  y: -2,
  transition: {
    duration: 0.2,
    ease: "easeOut"
  }
};

// Tap animation
export const tapScale = {
  scale: 0.98
};

// Layout animation settings
export const layoutTransition = {
  type: "spring",
  stiffness: 300,
  damping: 30
};

