'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

interface ImageGalleryProps {
  images: string[]
  title?: string
}

export function ImageGallery({ images, title = 'Imágenes' }: ImageGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  if (!images || images.length === 0) {
    return null
  }

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-lg">{title} ({images.length})</h3>
      
      {/* Grid de imágenes */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {images.map((url, index) => (
          <Dialog key={index}>
            <DialogTrigger asChild>
              <div className="relative aspect-square cursor-pointer group">
                <Image
                  src={url}
                  alt={`Imagen ${index + 1}`}
                  fill
                  className="object-cover rounded-lg transition-all group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg flex items-center justify-center">
                  <span className="text-white opacity-0 group-hover:opacity-100 text-sm font-semibold">
                    🔍 Ver
                  </span>
                </div>
              </div>
            </DialogTrigger>
            <DialogContent className="max-w-4xl">
              <div className="relative w-full h-[70vh]">
                <Image
                  src={url}
                  alt={`Imagen ${index + 1}`}
                  fill
                  className="object-contain"
                />
              </div>
              <div className="text-center text-sm text-gray-600 mt-2">
                Imagen {index + 1} de {images.length}
              </div>
            </DialogContent>
          </Dialog>
        ))}
      </div>
    </div>
  )
}