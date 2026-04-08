// Утиліта для формування повного URL зображення
// Винесена окремо щоб використовувати в різних місцях без дублювання
export const getImageUrl = (request, imagePath) => {
  if (!imagePath) return null;
  return `${request.protocol}://${request.hostname}${imagePath}`;
};
