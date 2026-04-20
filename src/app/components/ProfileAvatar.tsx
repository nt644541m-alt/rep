type ProfileAvatarProps = {
  name?: string | null;
  photoData?: string | null;
  size?: "sm" | "md" | "lg";
};

const sizeMap = {
  sm: "w-10 h-10 text-sm",
  md: "w-14 h-14 text-lg",
  lg: "w-20 h-20 text-2xl",
} as const;

function getInitial(name?: string | null) {
  if (!name) return "?";
  return name.trim().charAt(0).toUpperCase() || "?";
}

export function ProfileAvatar({
  name,
  photoData,
  size = "md",
}: ProfileAvatarProps) {
  const classes = sizeMap[size];

  if (photoData) {
    return (
      <img
        src={photoData}
        alt={name || "Profile"}
        className={`${classes} rounded-full object-cover border border-border bg-muted`}
      />
    );
  }

  return (
    <div
      className={`${classes} rounded-full border border-border bg-primary/10 text-primary flex items-center justify-center font-semibold`}
      aria-hidden="true"
    >
      {getInitial(name)}
    </div>
  );
}
