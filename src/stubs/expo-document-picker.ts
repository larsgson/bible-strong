// Web stub for expo-document-picker

export type DocumentPickerOptions = {
  type?: string | string[]
  copyToCacheDirectory?: boolean
  multiple?: boolean
}

export type DocumentPickerResult = {
  canceled: boolean
  assets: Array<{
    uri: string
    name: string
    size?: number
    mimeType?: string
  }> | null
}

export async function getDocumentAsync(options?: DocumentPickerOptions): Promise<DocumentPickerResult> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined') {
      resolve({ canceled: true, assets: null })
      return
    }

    const input = document.createElement('input')
    input.type = 'file'

    if (options?.multiple) {
      input.multiple = true
    }

    if (options?.type) {
      const types = Array.isArray(options.type) ? options.type : [options.type]
      input.accept = types.join(',')
    }

    input.onchange = (e) => {
      const files = (e.target as HTMLInputElement).files
      if (files && files.length > 0) {
        const assets = Array.from(files).map(file => ({
          uri: URL.createObjectURL(file),
          name: file.name,
          size: file.size,
          mimeType: file.type,
        }))
        resolve({ canceled: false, assets })
      } else {
        resolve({ canceled: true, assets: null })
      }
    }

    input.oncancel = () => {
      resolve({ canceled: true, assets: null })
    }

    input.click()
  })
}

export default { getDocumentAsync }
