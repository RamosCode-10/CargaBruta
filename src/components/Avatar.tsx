interface AvatarProps {
  name: string;
  photo?: string;
  className?: string;
  textClassName?: string;
}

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
