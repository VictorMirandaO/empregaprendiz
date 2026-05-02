export async function obterLocalizacaoExata(): Promise<{ cidade: string, estado: string } | null> {
  return new Promise((resolve) => {
    const fetchFromIP = async () => {
      try {
        const res = await fetch("https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=pt")
        const data = await res.json()
        const estado = data.principalSubdivisionCode ? data.principalSubdivisionCode.split('-')[1] : data.principalSubdivision
        resolve({ cidade: data.city || data.locality, estado })
      } catch (e) {
        resolve(null)
      }
    }

    if (!navigator.geolocation) {
      fetchFromIP()
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        try {
          const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=pt`)
          const data = await res.json()
          const estado = data.principalSubdivisionCode ? data.principalSubdivisionCode.split('-')[1] : data.principalSubdivision
          resolve({ cidade: data.city || data.locality, estado })
        } catch (e) {
          fetchFromIP()
        }
      },
      () => {
        // Fallback to IP if user denies GPS permission
        fetchFromIP()
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  })
}
