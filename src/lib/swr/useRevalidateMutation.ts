import { useSWRConfig } from "swr";

export default function useRevalidateMutation() {
  const { cache, mutate } = useSWRConfig();

  return (matcher: RegExp) => {
    if (!(cache instanceof Map)) throw new Error("useRevalidateMutation membutuhkan cache SWR bertipe Map");

    const keys = [...cache.keys()].filter((key) => matcher.test(key));

    return Promise.all(keys.map((key) => mutate(key)));
  };
}
