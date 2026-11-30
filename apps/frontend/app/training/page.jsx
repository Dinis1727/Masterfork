"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { TrainingAPI } from "../../lib/api";
import SelectField from "../../components/SelectField";

const areas = [
  {
    value: "cozinha",
    number: "01",
    title: "Cozinha profissional",
    description:
      "Técnicas de confeção, preparação e organização do trabalho em cozinha.",
    tags: ["TÉCNICA", "PREPARAÇÃO", "ORGANIZAÇÃO"],
  },
  {
    value: "pastelaria",
    number: "02",
    title: "Pastelaria & padaria",
    description:
      "Massas, fermentação e sobremesas. Conhecimento aplicado à produção e ao serviço.",
    tags: ["MASSAS", "FERMENTAÇÃO", "SOBREMESAS"],
  },
  {
    value: "mesa",
    number: "03",
    title: "Serviço de mesa & bar",
    description:
      "O cuidado com o cliente, a apresentação e os detalhes que fazem parte de receber bem.",
    tags: ["SALA", "BAR", "HOSPITALIDADE"],
  },
];
const schema = z.object({
  nome: z.string().trim().min(2, "Indique o seu nome."),
  email: z.string().trim().email("Indique um email válido."),
  formacao: z.enum(["cozinha", "pastelaria", "mesa"], {
    errorMap: () => ({ message: "Selecione uma área de interesse." }),
  }),
});

export default function TrainingPage() {
  const [success, setSuccess] = React.useState(false);
  const [serverError, setServerError] = React.useState("");
  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { nome: "", email: "", formacao: "" },
  });
  const onSubmit = async (data) => {
    setSuccess(false);
    setServerError("");
    try {
      const response = await TrainingAPI.create(data);
      if (
        response?.data?.success !== true ||
        response.status < 200 ||
        response.status >= 300
      )
        throw new Error("Invalid response");
      setSuccess(true);
      reset();
    } catch {
      setServerError(
        "Não foi possível enviar o pedido. Os seus dados continuam no formulário. Tente novamente ou contacte-nos por email.",
      );
    }
  };
  const chooseArea = (value) => {
    setSuccess(false);
    setServerError("");
    setValue("formacao", value, { shouldValidate: true });
    document.getElementById("academy-enquiry")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
    document.getElementById("training-name")?.focus({ preventScroll: true });
  };
  return (
    <div className="mf-editorial-page academy-page">
      <div className="mf-page-kicker">
        <Link href="/">MASTERFORK</Link>
        <span aria-hidden="true">/</span>
        <span>ACADEMIA</span>
      </div>
      <header className="academy-hero">
        <div className="academy-hero-copy">
          <p className="mf-eyebrow">FORMAÇÃO / PESSOAS / PRÁTICA</p>
          <h1>
            O saber faz
            <br />
            <span>a diferença.</span>
          </h1>
          <p>
            Há conhecimento que se aprende a fazer. Na cozinha, na pastelaria e
            no serviço de sala, cada detalhe é uma oportunidade para evoluir.
          </p>
          <div className="mf-actions">
            <a href="#academy-areas" className="mf-button">
              Conhecer as áreas
            </a>
            <a href="#academy-enquiry" className="mf-text-link">
              Quero saber mais
            </a>
          </div>
          <div className="academy-disciplines">
            <span>COZINHA</span>
            <span>PASTELARIA</span>
            <span>SALA & BAR</span>
          </div>
        </div>
        <figure className="academy-hero-photo">
          <div>
            <Image
              src="/images/masterfork-workshop.webp"
              alt="Participantes no workshop Comer sem Culpa da Academia MasterFork"
              fill
              priority
              sizes="(max-width: 760px) 100vw, 44vw"
            />
          </div>
          <figcaption>
            <span>APRENDER EM CONJUNTO.</span>
            <span>ACADEMIA MASTERFORK</span>
          </figcaption>
        </figure>
      </header>

      <section
        id="academy-areas"
        className="academy-areas"
        aria-labelledby="areas-title"
      >
        <div className="academy-section-heading">
          <p className="mf-eyebrow">01 / ENCONTRE A SUA ÁREA</p>
          <h2>
            Conhecimento para
            <br />
            levar para o serviço.
          </h2>
          <p>
            Escolha uma área e fale connosco sobre a formação que procura, para
            si ou para a sua equipa.
          </p>
        </div>
        <div className="academy-area-list">
          {areas.map((area) => (
            <article className="academy-area" key={area.value}>
              <span className="academy-area-number">{area.number}</span>
              <div>
                <h3>{area.title}</h3>
                <p>{area.description}</p>
                <ul aria-label="Temas">
                  {area.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => chooseArea(area.value)}
                aria-label={`Saber mais sobre ${area.title}`}
              >
                Saber mais
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="academy-practice" aria-labelledby="practice-title">
        <div className="academy-practice-photo">
          <Image
            src="/images/masterfork-workshop-cozinha.webp"
            alt="Preparação culinária apresentada no workshop Comer sem Culpa da MasterFork"
            fill
            sizes="(max-width: 760px) 100vw, 42vw"
          />
        </div>
        <div>
          <p className="mf-eyebrow">UM OLHAR SOBRE A ACADEMIA</p>
          <h2 id="practice-title">
            Aprender.
            <br />
            Fazer. Partilhar.
          </h2>
          <p>
            O workshop “Comer sem Culpa” reuniu participantes na Academia
            MasterFork para explorar a alimentação e a preparação de receitas.
            Um momento de aprendizagem que faz parte do nosso percurso.
          </p>
          <a
            href="https://masterfork.pt/workshop-comer-sem-culpa/"
            target="_blank"
            rel="noopener noreferrer"
            className="mf-text-link"
          >
            Conhecer este workshop
          </a>
        </div>
      </section>

      <section
        id="academy-enquiry"
        className="academy-enquiry"
        aria-labelledby="enquiry-title"
      >
        <div className="academy-enquiry-copy">
          <p className="mf-eyebrow">02 / O PRÓXIMO PASSO</p>
          <h2 id="enquiry-title">
            A sua próxima
            <br />
            aprendizagem
            <br />
            começa aqui.
          </h2>
          <p>
            Deixe-nos o seu contacto e a área de interesse. Falaremos consigo
            sobre as opções de formação.
          </p>
          <a href="mailto:geral@masterfork.pt" className="mf-text-link">
            geral@masterfork.pt
          </a>
        </div>
        <form
          className="academy-form"
          onSubmit={handleSubmit(onSubmit)}
          onChange={() => {
            if (success) setSuccess(false);
            if (serverError) setServerError("");
          }}
          noValidate
          aria-busy={isSubmitting}
        >
          <div className="academy-form-header">
            <p className="mf-eyebrow">PEDIDO DE INSCRIÇÃO</p>
            <h3>Conte-nos o que procura.</h3>
            <p>Preencha os três campos. A equipa entra em contacto consigo.</p>
          </div>
          {success && (
            <div
              className="academy-notice academy-notice-success"
              role="status"
            >
              Pedido enviado com sucesso. A equipa MasterFork entrará em
              contacto consigo.
            </div>
          )}
          {serverError && (
            <div className="academy-notice academy-notice-error" role="alert">
              {serverError}
            </div>
          )}
          <div className="academy-field">
            <label htmlFor="training-name">Nome completo</label>
            <input
              id="training-name"
              autoComplete="name"
              placeholder="O seu nome completo"
              aria-required="true"
              {...register("nome")}
              aria-invalid={Boolean(errors.nome)}
              aria-describedby={errors.nome ? "training-name-error" : undefined}
            />
            {errors.nome && (
              <span
                id="training-name-error"
                className="academy-field-error"
                role="alert"
              >
                {errors.nome.message}
              </span>
            )}
          </div>
          <div className="academy-field">
            <label htmlFor="training-email">Email</label>
            <input
              id="training-email"
              type="email"
              autoComplete="email"
              placeholder="nome@exemplo.pt"
              aria-required="true"
              {...register("email")}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={
                errors.email ? "training-email-error" : undefined
              }
            />
            {errors.email && (
              <span
                id="training-email-error"
                className="academy-field-error"
                role="alert"
              >
                {errors.email.message}
              </span>
            )}
          </div>
          <div className="academy-field">
            <label id="training-area-label" htmlFor="training-area">
              Área de interesse
            </label>
            <Controller
              name="formacao"
              control={control}
              render={({ field }) => (
                <SelectField
                  {...field}
                  id="training-area"
                  labelId="training-area-label"
                  placeholder="Escolha a sua área"
                  required
                  invalid={Boolean(errors.formacao)}
                  describedBy={
                    errors.formacao ? "training-area-error" : undefined
                  }
                  disabled={isSubmitting}
                  options={areas.map((area) => ({
                    value: area.value,
                    label: area.title,
                    description: area.tags.join(" · "),
                  }))}
                  onChange={(value) => {
                    field.onChange(value);
                    setSuccess(false);
                    setServerError("");
                  }}
                />
              )}
            />
            {errors.formacao && (
              <span
                id="training-area-error"
                className="academy-field-error"
                role="alert"
              >
                {errors.formacao.message}
              </span>
            )}
          </div>
          <p className="academy-form-note">
            Este pedido permite iniciar o contacto. A disponibilidade e as
            condições da formação serão confirmadas pela equipa.
          </p>
          <button type="submit" className="mf-button" disabled={isSubmitting}>
            {isSubmitting ? "A enviar…" : "Enviar pedido de inscrição"}
          </button>
        </form>
      </section>
    </div>
  );
}
