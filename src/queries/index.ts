export async function fetcher<T>(url: string, options?: RequestInit) {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers || {}),
      },
      credentials: "include",
    });;

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error || 'An error occurred while fetching the data.');
    }

    return data as T;
  } catch (error) {
    console.log("Fetcher error:", error);
    throw error;
  }
}