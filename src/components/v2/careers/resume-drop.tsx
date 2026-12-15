'use client'

import { useId, useRef, useState } from 'react'

/*
 * Resume picker for the job application form: a drop zone that is also the
 * file input's label, so a click, a tap, the keyboard or a dropped file all
 * work. Same checks as the old FileUpload (size, extension, MIME type); the
 * chosen file is handed back through onFileSelect.
 */
const MIME = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']

function size(n: number) {
  return n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`
}

export function ResumeDrop({
  accept,
  maxSize,
  onFileSelect,
  error,
  label,
}: {
  accept: string
  maxSize: number
  onFileSelect: (file: File | null) => void
  error?: string
  label: string
}) {
  const id = useId()
  const [file, setFile] = useState<File | null>(null)
  const [drag, setDrag] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const shown = error || fileError

  const handle = (f: File) => {
    setFileError(null)
    if (f.size > maxSize) {
      setFileError(`File too large. Max size is ${maxSize / 1024 / 1024}MB`)
      return
    }
    const ext = f.name.split('.').pop()?.toLowerCase()
    const allowed = accept.split(',').map((e) => e.trim().replace('.', ''))
    if (!ext || !allowed.includes(ext) || !MIME.includes(f.type)) {
      setFileError(`Invalid file type. Allowed: ${accept}`)
      return
    }
    setFile(f)
    onFileSelect(f)
  }

  const remove = () => {
    setFile(null)
    setFileError(null)
    onFileSelect(null)
    if (input.current) input.current.value = ''
  }

  return (
    <div className="fld" data-error={shown ? '' : undefined}>
      <span className="lb" id={`${id}-l`}>
        {label}
      </span>
      {file ? (
        <div className="cr-file" data-testid="file-upload">
          <div>
            <b>{file.name}</b>
            <span>{size(file.size)}, ready to send</span>
          </div>
          <button type="button" onClick={remove} aria-label={`Remove ${file.name}`}>
            Remove
          </button>
        </div>
      ) : (
        <label
          className="cr-drop"
          htmlFor={id}
          data-testid="file-upload"
          data-drag={drag}
          data-error={shown ? 'true' : undefined}
          onDragOver={(e) => {
            e.preventDefault()
            setDrag(true)
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDrag(false)
            if (e.dataTransfer.files[0]) handle(e.dataTransfer.files[0])
          }}
        >
          <b>Drop your resume here</b>
          <span>
            or <u>browse files</u> on your device
          </span>
          <small>PDF, DOC or DOCX, up to 5MB</small>
        </label>
      )}
      <input
        ref={input}
        id={id}
        type="file"
        accept={accept}
        className="cr-vh"
        aria-labelledby={`${id}-l`}
        aria-invalid={shown ? 'true' : undefined}
        aria-describedby={shown ? 'file-upload-error' : undefined}
        onChange={(e) => {
          if (e.target.files?.[0]) handle(e.target.files[0])
        }}
      />
      {shown && (
        <p id="file-upload-error" className="err" role="alert">
          {shown}
        </p>
      )}
    </div>
  )
}
