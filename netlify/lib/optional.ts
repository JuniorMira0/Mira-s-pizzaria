/** Um quadro que falhar fica vazio (null) sem derrubar os outros */
export const optional = async <T, R>(
  promise: Promise<T>,
  map: (data: T) => R,
) => {
  try {
    return map(await promise);
  } catch (error) {
    console.error('Falha em um quadro do painel:', error);
    return null;
  }
};
