import { useQuery } from "@tanstack/react-query";
import { useActiveScope } from "#/common/use-active-scope";
import { getUsageDailyOptions, getUsageOptions } from "./api";

const TREND_DAYS = 7;

/** Workspace usage plus the recent daily trend. */
export const useDashboard = () => {
  useActiveScope();
  const usageQuery = useQuery(getUsageOptions());
  const dailyQuery = useQuery(getUsageDailyOptions(TREND_DAYS));

  return {
    usage: usageQuery.data,
    daily: dailyQuery.data ?? [],
    isPending: usageQuery.isPending || dailyQuery.isPending,
    isError: usageQuery.isError || dailyQuery.isError,
    refetch: () => {
      usageQuery.refetch();
      dailyQuery.refetch();
    },
  };
};
