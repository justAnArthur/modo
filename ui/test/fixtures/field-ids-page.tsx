import { createRoot } from 'react-dom/client'
import Field from '../../components/inputs/field'
import FileDropzone from '../../components/inputs/file-dropzone'
import { Input } from '../../components/inputs/input'

createRoot(document.getElementById('root')!).render(
  <div className="flex w-80 flex-col gap-4">
    <Field>
      <Field.Label>E-mail</Field.Label>
      <Input id="email" />
    </Field>
    <Field>
      <Field.Label>Files</Field.Label>
      <FileDropzone id="files" />
    </Field>
  </div>,
)
