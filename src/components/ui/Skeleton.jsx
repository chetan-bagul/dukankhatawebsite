// Reserve space for content while its data is on the way.

const Skeleton = ({ className = "" }) => {
  return (
    <div
      aria-hidden="true"
      className={`
                rounded-md
                bg-[linear-gradient(100deg,#e2e8f0_25%,#f8fafc_50%,#e2e8f0_75%)] bg-size-[200%_100%]
                motion-safe:animate-shimmer
                ${className}
            `}
    />
  );
};

export default Skeleton;
