import { useMemo, useState } from 'react';

export interface UseTableFiltersProps<T> {
  readonly items: readonly T[];
  readonly predicate: (item: T, query: string, status: string, sex: string, pasture: string) => boolean;
}

export interface UseTableFiltersResult<T> {
  readonly query: string;
  readonly setQuery: (value: string) => void;
  readonly status: string;
  readonly setStatus: (value: string) => void;
  readonly sex: string;
  readonly setSex: (value: string) => void;
  readonly pasture: string;
  readonly setPasture: (value: string) => void;
  readonly filteredItems: readonly T[];
}

export const useTableFilters = <T,>({ items, predicate }: UseTableFiltersProps<T>): UseTableFiltersResult<T> => {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('todos');
  const [sex, setSex] = useState('todos');
  const [pasture, setPasture] = useState('todos');

  const filteredItems = useMemo(
    () => items.filter((item) => predicate(item, query, status, sex, pasture)),
    [items, predicate, query, status, sex, pasture],
  );

  return { query, setQuery, status, setStatus, sex, setSex, pasture, setPasture, filteredItems };
};
