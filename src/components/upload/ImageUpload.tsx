'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import Image from 'next/image'

interface ImageUploadProps {
  value?: string[]
  onChange: (urls: string[]) => void
  maxImages?: number
  folder?: string
}

export function ImageUpload({ 
  value = [], 
  onChange, 
  maxImages = 5,
  folder = 'fixhome'
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [previews, setPreviews] = useState<string[]>(value)

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    
    if (files.length === 0) return

    // Validar número máximo de imágenes
    if (previews.length + files.length > maxImages) {
      toast.error(`Máximo ${maxImages} imágenes permitidas`)
      return
    }

    // Validar tamaño (5MB por imagen)
    const invalidFiles = files.filter(file => file.size > 5 * 1024 * 1024)
    if (invalidFiles.length > 0) {
      toast.error('Algunas imágenes superan los 5MB')
      return
    }

    // Validar tipo de archivo
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
    const invalidTypes = files.filter(file => !validTypes.includes(file.type))
    if (invalidTypes.length > 0) {
      toast.error('Solo se permiten imágenes JPG, PNG o WEBP')
      return
    }

    setUploading(true)

    try {
      const uploadPromises = files.map(async (file) => {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('folder', folder)

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        const data = await response.json()

        if (!data.success) {
          throw new Error(data.error || 'Error al subir imagen')
        }

        return data.url
      })

      const urls = await Promise.all(uploadPromises)
      const newPreviews = [...previews, ...urls]
      
      setPreviews(newPreviews)
      onChange(newPreviews)
      
      toast.success(`${urls.length} imagen(es) subida(s) exitosamente`)
    } catch (error: any) {
      toast.error(error.message || 'Error al subir imágenes')
    } finally {
      setUploading(false)
    }
  }

  const handleRemove = (index: number) => {
    const newPreviews = previews.filter((_, i) => i !== index)
    setPreviews(newPreviews)
    onChange(newPreviews)
    toast.success('Imagen eliminada')
  }

  return (
    <div className="space-y-4">
      {/* Botón de subida */}
      <div className="flex items-center gap-4">
        <label
          htmlFor="image-upload"
          className={`
            flex items-center justify-center px-4 py-2 
            border-2 border-dashed border-gray-300 rounded-lg
            cursor-pointer hover:border-blue-500 transition-colors
            ${uploading ? 'opacity-50 cursor-not-allowed' : ''}
            ${previews.length >= maxImages ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          <input
            id="image-upload"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/jpg"
            multiple
            onChange={handleFileSelect}
            disabled={uploading || previews.length >= maxImages}
            className="hidden"
          />
          <div className="text-center">
            <p className="text-sm font-medium text-gray-700">
              {uploading ? '⏳ Subiendo...' : '📸 Seleccionar imágenes'}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {previews.length}/{maxImages} imágenes (Máx 5MB c/u)
            </p>
          </div>
        </label>
      </div>

      {/* Grid de previews */}
      {previews.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {previews.map((url, index) => (
            <div key={index} className="relative group">
              <div className="aspect-square relative rounded-lg overflow-hidden bg-gray-100">
                <Image
                  src={url}
                  alt={`Preview ${index + 1}`}
                  fill
                  className="object-cover"
                />
              </div>
              <button
                type="button"
                onClick={() => handleRemove(index)}
                className="
                  absolute top-2 right-2 
                  bg-red-500 text-white rounded-full 
                  w-6 h-6 flex items-center justify-center
                  opacity-0 group-hover:opacity-100 transition-opacity
                  hover:bg-red-600
                "
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Información */}
      <div className="text-xs text-gray-500">
        <p>• Formatos aceptados: JPG, PNG, WEBP</p>
        <p>• Tamaño máximo por imagen: 5MB</p>
        <p>• Máximo {maxImages} imágenes</p>
      </div>
    </div>
  )
}