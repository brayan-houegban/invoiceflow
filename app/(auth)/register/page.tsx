'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'

const schema = z.object({
  full_name: z.string().min(2, 'Minimum 2 caractères'),
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Minimum 6 caractères'),
})

type FormData = z.infer<typeof schema>

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data: FormData) {
    setIsLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: { data: { full_name: data.full_name } },
    })
    setIsLoading(false)

    if (error) {
      toast.error(error.message)
    } else {
      window.location.href = '/dashboard'
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0A0A0B] px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7F77DD] to-[#534AB7] flex items-center justify-center text-white font-bold text-lg">
              IF
            </div>
            <span className="text-white text-xl font-semibold">InvoiceFlow</span>
          </div>
          <h1 className="text-2xl font-semibold text-white">Créer un compte</h1>
          <p className="text-zinc-400 mt-2 text-sm">Commencez à gérer vos factures</p>
        </div>

        {/* Form */}
        <div className="bg-[#111113] border border-zinc-800 rounded-2xl p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="full_name" className="text-zinc-300 text-sm">Nom complet</Label>
              <Input
                id="full_name"
                {...register('full_name')}
                placeholder="Samuel Houegban"
                className="bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-[#7F77DD]"
              />
              {errors.full_name && <p className="text-red-400 text-xs">{errors.full_name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-zinc-300 text-sm">Email</Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                placeholder="vous@exemple.com"
                className="bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-[#7F77DD]"
              />
              {errors.email && <p className="text-red-400 text-xs">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-zinc-300 text-sm">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                {...register('password')}
                placeholder="••••••••"
                className="bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-[#7F77DD]"
              />
              {errors.password && <p className="text-red-400 text-xs">{errors.password.message}</p>}
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#534AB7] hover:bg-[#4A42A3] text-white border-0 h-11"
            >
              {isLoading ? 'Création...' : 'Créer mon compte'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-500">
            Déjà un compte ?{' '}
            <Link href="/login" className="text-[#7F77DD] hover:text-[#AFA9EC] transition-colors">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}