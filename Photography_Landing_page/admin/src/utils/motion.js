export const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
export const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
};
