"use client"

import * as React from "react"

import {
  PhotoGallery,
  type PhotoGalleryImage,
  type PhotoGalleryPanel,
  type PhotoGalleryProps,
} from "./photo-gallery"

type ListingGalleryImage = PhotoGalleryImage
type ListingGalleryPanel = PhotoGalleryPanel
type ListingGalleryProps = PhotoGalleryProps

/**
 * `PhotoGallery` for a home. It never crops: MLS rules forbid cropping out
 * disclosures printed on a photo.
 */
function ListingGallery({ label = "Listing photos", ...props }: ListingGalleryProps) {
  return <PhotoGallery data-slot="listing-gallery" label={label} {...props} />
}

export { ListingGallery }
export type { ListingGalleryImage, ListingGalleryPanel, ListingGalleryProps }
