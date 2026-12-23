"use client";
import React from 'react';
import Image from 'next/image';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { TrainingAPI } from '../../lib/api';
import PageHero from '../../components/PageHero';
import Select from '../../components/Select';
import { courses } from '../../lib/services';

const schema = z.object({
  nome: z.string().min(2, 'Nome obrigatório'),
  email: z.string().email('Indique um email válido'),
  formacao: z.enum(['cozinha', 'pastelaria', 'mesa'], {
    errorMap: () => ({ message: 'Escolha a área que lhe interessa' }),
  }),
});

const areas = courses.map(({ id, title }) => ({ value: id, label: title }));

export default function TrainingPage() {
  const [success, setSuccess] = React.useState(false);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { nome: '', email: '', formacao: '' } });

  const onSubmit = async (data) => {
    try {
      const res = await TrainingAPI.create(data);
      const ok = res && res.status >= 200 && res.status < 300 && res.data && res.data.success === true;
      if (!ok) throw new Error('Resposta inválida do servidor');
      setSuccess(true);
      reset();
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Falha ao enviar inscrição de formação:', err);
      // eslint-disable-next-line no-alert
      alert('Ocorreu um erro ao enviar. Tente novamente.');
    }
  };
  return (
    <>
      <PageHero
        title="Academia"
        lead="Formação em cozinha, pastelaria, sala e bar, com prática presencial em Ovar, conteúdos online e certificado. Também vamos às suas instalações."
        image="/fotos/bombons.jpg"
        alt="Bombons de chocolate pintados à mão, acabados de fazer"
      />
      <div className="page">

      <section className="grid gap-x-6 gap-y-10 md:grid-cols-3" aria-label="Áreas de formação">
        {courses.map((course) => (
          <article key={course.id}>
            <div className="relative h-80 bg-cinza lg:h-[480px]">
              <Image src={course.image} alt="" fill sizes="(max-width: 768px) 100vw, 410px" className="object-cover" />
            </div>
            <h2 className="mt-5 text-4xl">{course.title}</h2>
            <p className="mt-2 text-tinta-suave">{course.desc}</p>
          </article>
        ))}
      </section>

      <section className="panel mt-16 grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-14 lg:p-12">
        <div>
          <h2 className="section-title">Inscreva-se</h2>
          <p className="mt-3 text-tinta-suave">Diga-nos a área que lhe interessa. Contactamos por email com as datas da próxima turma.</p>
        </div>
        <div>
        {success && (
          <div className="notice-ok mb-6">
            Inscrição enviada. Contactamos em breve por email.
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="nome" className="field-label">Nome completo</label>
            <input
              type="text"
              id="nome"
              {...register('nome')}
              aria-invalid={!!errors.nome}
              className="field"
            />
            {errors.nome && <span className="field-error">{errors.nome.message}</span>}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="field-label">Email</label>
            <input
              type="email"
              id="email"
              {...register('email')}
              aria-invalid={!!errors.email}
              className="field"
            />
            {errors.email && <span className="field-error">{errors.email.message}</span>}
          </div>

          <div className="flex flex-col gap-2">
            <label id="formacao-label" htmlFor="formacao" className="field-label">Área de interesse</label>
            <Controller
              name="formacao"
              control={control}
              render={({ field }) => (
                <Select
                  ref={field.ref}
                  id="formacao"
                  labelId="formacao-label"
                  options={areas}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  placeholder="Escolha uma área"
                  invalid={!!errors.formacao}
                  describedBy={errors.formacao ? 'formacao-erro' : undefined}
                />
              )}
            />
            {errors.formacao && <span id="formacao-erro" className="field-error">{errors.formacao.message}</span>}
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'A enviar...' : 'Enviar inscrição'}
            </button>
          </div>
        </form>
        </div>
      </section>
      </div>
    </>
  );
}
