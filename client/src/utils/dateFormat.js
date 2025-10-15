export function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const diffHours = Math.floor(diff / (1000 * 60 * 60));
  const diffDays = Math.floor(diff / (1000 * 60 * 60 * 24));

  // 24시간 이내
  if (diffHours < 24) {
    if (diffHours === 0) {
      const diffMinutes = Math.floor(diff / (1000 * 60));
      if (diffMinutes === 0) {
        return '방금 전';
      }
      return `${diffMinutes}분 전`;
    }
    return `${diffHours}시간 전`;
  }
}

export function formatDateTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return `${year}/${month}/${day} (${hours}:${minutes}:${seconds})`;
  
}
