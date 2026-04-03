/**
 * @fileoverview Cloudinary image upload service.
 * Handles uploading local images to Cloudinary via unsigned preset.
 * @module services/cloudinaryService
 */

import { Platform } from "react-native";

/** @constant {string} CLOUD_NAME - Cloudinary cloud name */
const CLOUD_NAME = "dq55ggksn";

/** @constant {string} UPLOAD_PRESET - Cloudinary unsigned upload preset */
const UPLOAD_PRESET = "nexo_otaku_preset";

/**
 * Uploads a local image to Cloudinary and returns the secure URL.
 * @param {string} imageUri - Local file URI of the image to upload.
 * @returns {Promise<string|null>} The secure HTTPS URL of the uploaded image, or null if no URI provided.
 * @throws {Error} If the upload fails or Cloudinary returns an error.
 */
export const uploadImageToCloudinary = async (imageUri) => {
  if (!imageUri) return null;

  try {
    const data = new FormData();

    const filename = imageUri.split("/").pop() || "upload.jpg";
    const match = /\.(\w+)$/.exec(filename);
    let type = match ? `image/${match[1] === "jpg" ? "jpeg" : match[1]}` : `image/jpeg`;

    data.append("file", {
      uri: Platform.OS === "ios" ? imageUri.replace("file://", "") : imageUri,
      name: filename.includes('.') ? filename : `${filename}.jpg`,
      type,
    });

    data.append("upload_preset", UPLOAD_PRESET);
    data.append("cloud_name", CLOUD_NAME);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      {
        method: "post",
        body: data,
      },
    );

    const file = await res.json();

    if (file.secure_url) {
      return file.secure_url;
    } else {
      console.error("Cloudinary response error:", file);
      throw new Error("Failed to upload image");
    }
  } catch (error) {
    console.error("Error uploading image to Cloudinary:", error);
    throw error;
  }
};
