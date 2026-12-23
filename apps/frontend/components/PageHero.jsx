import Image from 'next/image';

export default function PageHero({ title, lead, image, alt, position = 'object-center' }) {
  return (
    <section data-dark className="hero relative flex min-h-[max(28rem,68svh)] items-end overflow-hidden bg-garrafa text-white">
      <Image src={image} alt={alt} fill priority quality={85} sizes="100vw" className={`object-cover ${position}`} />
      <div className="absolute inset-0 bg-gradient-to-t from-garrafa via-garrafa/25 via-60% to-garrafa/45" />
      <div className="shell relative pb-10 pt-36 md:pb-14">
        <h1 className="poster text-[clamp(4rem,11vw,10rem)]">{title}</h1>
        <p className="mt-6 max-w-[52ch] text-xl leading-snug md:text-2xl md:leading-snug">{lead}</p>
      </div>
    </section>
  );
}
