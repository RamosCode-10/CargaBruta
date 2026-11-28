interface AvatarProps {
  name: string;
  photo?: string;
  className?: string; // tamanho e fundo, ex: "w-12 h-12 bg-surface"
  textClassName?: string; // tamanho da inicial, ex: "text-2xl"
}

/** Foto de perfil, ou a inicial do nome quando não há foto. */
export default function Avatar({ name, photo, className = '', textClassName = 'text-2xl' }: AvatarProps) {
  const initial = name ? name[0].toUpperCase() : '?';

  return (
    <div className={`border-2 border-primary flex items-center justify-center overflow-hidden shrink-0 ${className}`}>
      {photo ? (
        <img src={photo} alt="Foto de perfil" className="w-full h-full object-cover" />
      ) : (
        <span className={`font-heading text-primary ${textClassName}`}>{initial}</span>
      )}
    </div>
  );
}
