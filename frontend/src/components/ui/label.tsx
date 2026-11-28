import * as React from 'react'
import * as LabelPrimitive from '@radix-ui/react-label'
import { cn } from '@/lib/utils'

function Label({
  className,
  plain = false,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root> & { plain?: boolean }) {
  return (
    <LabelPrimitive.Root
      className={cn(!plain && 'mono-label text-xs text-subtle', className)}
      {...props}
    />
  )
}

export { Label }