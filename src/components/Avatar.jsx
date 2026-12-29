/** A person's picture, or the first letter of the name. */
export default function Avatar({ person, className = "w-10 h-10" }) {
  if (person?.avatar) {
    return <img src={person.avatar} alt="" loading="lazy" className={`${className} rounded-full object-cover shrink-0`} />;
  }
  return (
    <span aria-hidden="true" className={`${className} rounded-full bg-blue-100 text-blue-800 font-semibold flex items-center justify-center shrink-0`}>
      {/* Spread keeps a letter whole when it takes two code units */}
      {[...(person?.name ?? "?")][0].toUpperCase()}
    </span>
  );
}
