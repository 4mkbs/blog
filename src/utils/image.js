export const PLACEHOLDER_IMAGE =
  "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&auto=format&fit=crop";

/** For onError: a cover that no longer exists gets the placeholder, once. */
export const showPlaceholder = ({ currentTarget }) => {
  if (currentTarget.src !== PLACEHOLDER_IMAGE) currentTarget.src = PLACEHOLDER_IMAGE;
};
