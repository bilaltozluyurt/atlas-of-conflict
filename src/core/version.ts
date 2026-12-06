// Veri adreslerine derleme sürümü ekler (önbellek kırıcı)
export const v = (url: string): string => `${url}${url.includes('?') ? '&' : '?'}v=${__BUILD_ID__}`;
