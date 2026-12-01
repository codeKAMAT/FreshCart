import type { ImageSourcePropType } from "react-native";

/**
 * Static requires so Metro bundles the images.
 * Product photos: Unsplash (Unsplash License). The remaining catalogue items
 * fall back to Microsoft Fluent Emoji 3D (MIT).
 */
export const IMAGES: Record<string, ImageSourcePropType> = {
  avocado: require("../assets/products/photo-avocado.jpg"),
  banana: require("../assets/products/photo-banana.jpg"),
  milk: require("../assets/products/photo-milk.jpg"),
  egg: require("../assets/products/photo-egg.jpg"),
  bread: require("../assets/products/photo-bread.jpg"),
  tomato: require("../assets/products/photo-tomato.jpg"),
  strawberry: require("../assets/products/photo-strawberry.jpg"),
  chicken: require("../assets/products/photo-chicken.jpg"),
  cheese: require("../assets/products/cheese.png"),
  greens: require("../assets/products/greens.png"),
  lemon: require("../assets/products/lemon.png"),
  croissant: require("../assets/products/croissant.png"),
};
