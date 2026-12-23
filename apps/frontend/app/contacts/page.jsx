import PageHero from '../../components/PageHero';
import { hours } from '../../lib/contact';

const MAP_EMBED =
  'https://www.google.com/maps/embed?pb=!1m10!1m8!1m3!1d328.1934795397188!2d-8.658861775249601!3d40.85829732834936!3m2!1i1024!2i768!4f13.1!5e1!3m2!1spt-BR!2sus!4v1762177189959!5m2!1spt-BR!2sus';

const REVIEW_URL =
  'https://www.google.com/search?sca_esv=16afa8dc77c0fa71&sxsrf=AHTn8zqYDGDenbM5GTd26zwA1AOe4q-94A:1739482785344&si=APYL9bs7Hg2KMLB-4tSoTdxuOx8BdRvHbByC_AuVpNyh0x2KzSvS6J0cxQaVVdjnqh6SaUpj83ZJWJ16GyH22w1HZtJJlj_k_kH1Qiy5aWukhG8O6ZLZdLFppvmCzHuAcMBfxh0_wfnp&q=MASTERFORK+Cr%C3%ADticas&sa=X&ved=2ahUKEwjlj42szsGLAxV3lP0HHdYFOT0Q0bkNegQIJBAD&biw=1412&bih=710&dpr=2';

export default function ContactsPage() {
  return (
    <>
      <PageHero
        title="Fale connosco"
        lead="Respondemos em menos de 24 horas, de segunda a sábado."
        image="/fotos/reuniao.jpg"
        alt="Três pessoas em reunião, sentadas em sofás cor de laranja"
        position="object-[50%_60%]"
      />
      <div className="page grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div>
          <h2 className="text-2xl tracking-normal">Telefone e email</h2>
          <a href="tel:+351963962074" className="poster mt-4 block whitespace-nowrap text-[clamp(4rem,9vw,8.5rem)] tabular-nums hover:underline hover:decoration-[0.05em]">
            963 962 074
          </a>
          <a href="mailto:geral@masterfork.pt" className="text-link mt-3 inline-block text-2xl">
            geral@masterfork.pt
          </a>
        </div>
        <div className="panel self-start">
          <h2 className="text-3xl">Horário</h2>
          <dl className="mt-4 space-y-2">
            {hours.map(([day, time]) => (
              <div key={day} className="flex justify-between gap-4">
                <dt>{day}</dt>
                <dd className="font-semibold tabular-nums">{time}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-8 text-3xl">Morada</h2>
          <address className="mt-3 not-italic">
            Rua Família de Colares Pinto 1695
            <br />
            3880-163 Ovar
          </address>
        </div>
      </div>

      <iframe
        title="Mapa com a localização da Masterfork em Ovar"
        src={MAP_EMBED}
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
        className="block h-[420px] w-full border-0 bg-cinza"
      />

      <div className="shell grid gap-12 py-16 md:grid-cols-2 md:gap-16">
        <section className="space-y-4">
          <h2 className="text-4xl">Marque uma visita</h2>
          <p className="text-tinta-suave">
            Recebemos reuniões, formações e provas de Masterbeer. Avise-nos antes de vir, para termos tudo pronto.
          </p>
        </section>
        <section className="space-y-4">
          <h2 className="text-4xl">Já trabalhou connosco?</h2>
          <p className="text-tinta-suave">Lemos todas as opiniões e usamo-las para melhorar os serviços e as formações.</p>
          <a href={REVIEW_URL} target="_blank" rel="noreferrer" className="btn btn-secondary">
            Escrever uma opinião no Google
          </a>
        </section>
      </div>
    </>
  );
}
