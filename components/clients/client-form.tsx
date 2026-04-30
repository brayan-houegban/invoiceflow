'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Plus } from 'lucide-react'
import { createClientAction } from '@/lib/actions/clients'

export function ClientForm() {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)

    const form = e.currentTarget
    const data = new FormData(form)

    const result = await createClientAction({
      name: data.get('name') as string,
      email: data.get('email') as string,
      phone: data.get('phone') as string,
      address: data.get('address') as string,
      company: data.get('company') as string,
    })

    setIsLoading(false)

    if (result.success) {
      toast.success('Client ajouté !')
      setOpen(false)
      form.reset()
    } else {
      toast.error(result.error || 'Erreur lors de l\'ajout')
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-[#534AB7] hover:bg-[#4A42A3] text-white border-0">
          <Plus className="h-4 w-4 mr-2" />
          Nouveau client
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-[#111113] border-zinc-800 text-white">
        <DialogHeader>
          <DialogTitle className="text-white">Nouveau client</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label className="text-zinc-300 text-sm">Nom complet *</Label>
            <Input
              name="name"
              placeholder="ex: Samuel Houegban"
              required
              className="bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-zinc-300 text-sm">Entreprise</Label>
            <Input
              name="company"
              placeholder="ex: Celtiis Bénin"
              className="bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-zinc-300 text-sm">Email</Label>
            <Input
              name="email"
              type="email"
              placeholder="ex: contact@celtiis.bj"
              className="bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-zinc-300 text-sm">Téléphone</Label>
            <Input
              name="phone"
              placeholder="ex: +229 97 00 00 00"
              className="bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-zinc-300 text-sm">Adresse</Label>
            <Input
              name="address"
              placeholder="ex: Cotonou, Bénin"
              className="bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500"
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-[#534AB7] hover:bg-[#4A42A3] text-white border-0"
            disabled={isLoading}
          >
            {isLoading ? 'Enregistrement...' : 'Ajouter le client'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}