import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, addDays, parseISO, isToday } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useDateLocale } from "@/hooks/useDateLocale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useTenant } from "@/hooks/useTenant";
import { useT } from "@/contexts/I18nContext";
import { useSiteContext } from "@/hooks/useSiteContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Calendar as CalendarIcon,
  Plus,
  Trash2,
  RotateCcw,
  Users,
  Clock,
  UtensilsCrossed,
  Wine,
  Package,
  ChefHat,
  Bell,
  CheckCheck,
  CircleDot,
  Printer,
  BookOpen,
} from "lucide-react";
import { toast } from "sonner";
import DashboardTooltip from "./DashboardTooltip";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/usePermissions";
import KitchenMenuManager, { type MenuItem } from "./KitchenMenuManager";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

type Category = "food" | "drink" | "other";
type Status = "received" | "preparing" | "ready" | "served";

interface Reservation {
  id: string;
  reservation_type: string;
  date: string;
  start_time: string | null;
  end_time: string | null;
  guest_name: string;
  guests_count: number | null;
  estimated_guests: number | null;
  status: string | null;
  site_id: string | null;
  special_requests: string | null;
}

interface KitchenOrder {
  id: string;
  tenant_id: string;
  reservation_id: string;
  item_name: string;
  quantity: number;
  category: Category;
  status: Status;
  notes: string | null;
  unit_price_eur: number | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

const CATEGORY_ICON: Record<Category, React.ElementType> = {
  food: UtensilsCrossed,
  drink: Wine,
  other: Package,
};

const STATUS_ICON: Record<Status, React.ElementType> = {
  received: CircleDot,
  preparing: ChefHat,
  ready: Bell,
  served: CheckCheck,
};

const STATUS_BADGE: Record<Status, string> = {
  received: "bg-muted text-muted-foreground",
  preparing: "bg-warning/15 text-warning-foreground border-warning/30",
  ready: "bg-accent/20 text-accent-foreground border-accent/40",
  served: "bg-primary/15 text-primary border-primary/30",
};

import {
  addHiddenCard,
  loadHiddenCards,
  removeHiddenCard,
  saveHiddenCards,
  splitHiddenCards,
} from "@/lib/kitchen-hidden-cards";

const KitchenOrdersPanel = () => {
  const t = useT();
  const { tenantId } = useTenant();
  const { can } = usePermissions();
  // Prices and the menu belong to people who manage business settings; the
  // database enforces the same rule.
  const canManagePrices = can("settings.manage");
  const { selectedSiteId } = useSiteContext();
  const queryClient = useQueryClient();
  const dateLocale = useDateLocale();
  const today = format(new Date(), "yyyy-MM-dd");
  const [selectedDate, setSelectedDate] = useState(today);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [pendingOrderDelete, setPendingOrderDelete] = useState<string | null>(
    null,
  );
  const [menuManagerOpen, setMenuManagerOpen] = useState(false);
  const [hiddenCards, setHiddenCards] = useState<string[]>([]);

  // Hidden cards are stored per tenant so a reload keeps the kitchen list clean.
  useEffect(() => {
    setHiddenCards(loadHiddenCards(tenantId));
  }, [tenantId]);

  const hideCard = (reservationId: string) => {
    setHiddenCards((prev) => {
      const next = addHiddenCard(prev, reservationId);
      saveHiddenCards(tenantId, next);
      return next;
    });
  };

  const restoreCard = (reservationId: string) => {
    setHiddenCards((prev) => {
      const next = removeHiddenCard(prev, reservationId);
      saveHiddenCards(tenantId, next);
      return next;
    });
  };

  const restoreAllCards = () => {
    setHiddenCards([]);
    saveHiddenCards(tenantId, []);
  };

  // Menu templates for quick-insert
  const { data: menuItems = [] } = useQuery({
    queryKey: ["kitchen-menu-items", tenantId],
    enabled: !!tenantId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("kitchen_menu_items")
        .select("*")
        .eq("tenant_id", tenantId!)
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });
      if (error) throw error;
      return (data ?? []) as MenuItem[];
    },
  });

  const selectedDateObj = parseISO(selectedDate);
  const shiftDay = (delta: number) =>
    setSelectedDate(format(addDays(selectedDateObj, delta), "yyyy-MM-dd"));

  // Reservations of restaurant/venue type for the selected date
  const { data: reservations = [], isLoading: resLoading } = useQuery({
    queryKey: ["kitchen-reservations", tenantId, selectedDate, selectedSiteId],
    enabled: !!tenantId,
    queryFn: async () => {
      let query = supabase
        .from("reservations")
        .select(
          "id, reservation_type, date, start_time, end_time, guest_name, guests_count, estimated_guests, status, site_id, special_requests",
        )
        .eq("tenant_id", tenantId!)
        .eq("date", selectedDate)
        .in("reservation_type", ["restaurant", "venue"])
        .neq("status", "cancelled")
        .order("start_time", { ascending: true, nullsFirst: false });
      if (selectedSiteId) query = query.eq("site_id", selectedSiteId);
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as Reservation[];
    },
  });

  const reservationIds = reservations.map((r) => r.id);

  // Orders for those reservations
  const { data: orders = [] } = useQuery({
    queryKey: ["kitchen-orders", tenantId, reservationIds],
    enabled: !!tenantId && reservationIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("kitchen_orders")
        .select("*")
        .eq("tenant_id", tenantId!)
        .in("reservation_id", reservationIds)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as KitchenOrder[];
    },
  });

  const ordersByReservation = useMemo(() => {
    const map = new Map<string, KitchenOrder[]>();
    for (const o of orders) {
      const list = map.get(o.reservation_id) ?? [];
      list.push(o);
      map.set(o.reservation_id, list);
    }
    return map;
  }, [orders]);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["kitchen-orders"] });
  };

  const addOrder = useMutation({
    mutationFn: async (reservationId: string) => {
      const { error } = await supabase.from("kitchen_orders").insert({
        tenant_id: tenantId!,
        reservation_id: reservationId,
        item_name: "",
        quantity: 1,
        category: "food",
        status: "received",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      invalidate();
      toast.success(t("kitchen.itemAdded"));
    },
    onError: () => toast.error(t("kitchen.error")),
  });

  const addOrderFromMenu = useMutation({
    mutationFn: async ({
      reservationId,
      menuItem,
    }: {
      reservationId: string;
      menuItem: MenuItem;
    }) => {
      const { error } = await supabase.from("kitchen_orders").insert({
        tenant_id: tenantId!,
        reservation_id: reservationId,
        item_name: menuItem.name,
        quantity: 1,
        category: menuItem.category,
        unit_price_eur: menuItem.unit_price_eur,
        status: "received",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      invalidate();
      toast.success(t("kitchen.itemAdded"));
    },
    onError: () => toast.error(t("kitchen.error")),
  });

  const updateOrder = useMutation({
    mutationFn: async ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<KitchenOrder>;
    }) => {
      const { error } = await supabase
        .from("kitchen_orders")
        .update(patch)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => invalidate(),
    onError: () => toast.error(t("kitchen.error")),
  });

  const deleteOrder = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("kitchen_orders")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      invalidate();
      toast.success(t("kitchen.itemDeleted"));
    },
    onError: () => toast.error(t("kitchen.error")),
  });

  const deleteOrderForReservation = useMutation({
    mutationFn: async (reservationId: string) => {
      const { error } = await supabase
        .from("kitchen_orders")
        .delete()
        .eq("tenant_id", tenantId!)
        .eq("reservation_id", reservationId);
      if (error) throw error;
      return reservationId;
    },
    onSuccess: (reservationId) => {
      invalidate();
      hideCard(reservationId);
      toast.success(t("kitchen.orderDeleted"));
    },
    onError: () => toast.error(t("kitchen.error")),
  });

  const bulkUpdateStatus = useMutation({
    mutationFn: async ({ ids, status }: { ids: string[]; status: Status }) => {
      if (ids.length === 0) return 0;
      const { error } = await supabase
        .from("kitchen_orders")
        .update({ status })
        .in("id", ids);
      if (error) throw error;
      return ids.length;
    },
    onSuccess: (count) => {
      invalidate();
      if (count && count > 0) {
        toast.success(
          t("kitchen.bulk.updated").replace("{count}", String(count)),
        );
      } else {
        toast.info(t("kitchen.bulk.nothingToUpdate"));
      }
    },
    onError: () => toast.error(t("kitchen.error")),
  });

  const { visible: visibleReservations, hidden: hiddenReservations } = useMemo(
    () => splitHiddenCards(reservations, hiddenCards),
    [reservations, hiddenCards],
  );

  const guestsLabel = (r: Reservation) =>
    r.guests_count ?? r.estimated_guests ?? "—";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-foreground">
            {t("kitchen.title")}
          </h2>
          <DashboardTooltip text={t("kitchen.tooltip")} />
        </div>
        <div className="flex items-center gap-2 print:hidden flex-wrap">
          <div className="flex items-center gap-1 rounded-md border border-border bg-card">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={() => shiftDay(-1)}
              aria-label={t("kitchen.prevDay")}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "h-9 px-3 gap-2 font-normal min-w-[180px] justify-start",
                    !selectedDate && "text-muted-foreground",
                  )}
                  aria-label={t("kitchen.pickDate")}
                >
                  <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                  {format(selectedDateObj, "PPP", { locale: dateLocale })}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDateObj}
                  onSelect={(d) => {
                    if (d) {
                      setSelectedDate(format(d, "yyyy-MM-dd"));
                      setDatePickerOpen(false);
                    }
                  }}
                  initialFocus
                  locale={dateLocale}
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={() => shiftDay(1)}
              aria-label={t("kitchen.nextDay")}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <Button
            variant={isToday(selectedDateObj) ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedDate(today)}
          >
            {t("kitchen.today")}
          </Button>
          {canManagePrices && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMenuManagerOpen(true)}
              className="gap-1.5"
            >
              <BookOpen className="h-4 w-4" />
              {t("kitchen.menu.manage")}
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="gap-1.5"
          >
            <Printer className="h-4 w-4" />
            {t("kitchen.print")}
          </Button>
          {hiddenReservations.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={restoreAllCards}
              className="gap-1.5"
            >
              <RotateCcw className="h-4 w-4" />
              {t("kitchen.restoreHidden").replace(
                "{count}",
                String(hiddenReservations.length),
              )}
            </Button>
          )}
        </div>
      </div>

      {resLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : visibleReservations.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-12 text-center text-muted-foreground">
          {t("kitchen.noReservations")}
        </div>
      ) : (
        <ul className="space-y-4 list-none p-0 m-0">
          {visibleReservations.map((r) => {
            const items = ordersByReservation.get(r.id) ?? [];
            const total = items.reduce(
              (sum, it) =>
                sum +
                (it.unit_price_eur != null
                  ? Number(it.unit_price_eur) * it.quantity
                  : 0),
              0,
            );
            return (
              <li key={r.id}>
                <Card
                  aria-label={t("kitchen.ordersFor").replace(
                    "{name}",
                    r.guest_name ?? "",
                  )}
                >
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-base">
                          {r.guest_name}
                        </CardTitle>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-xs text-muted-foreground">
                          <Badge
                            variant="outline"
                            className="text-xs capitalize"
                          >
                            {r.reservation_type}
                          </Badge>
                          {r.start_time && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {r.start_time.slice(0, 5)}
                              {r.end_time && `–${r.end_time.slice(0, 5)}`}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {guestsLabel(r)} {t("kitchen.guests")}
                          </span>
                        </div>
                        {r.special_requests && (
                          <p className="text-xs text-muted-foreground mt-1.5 italic">
                            {r.special_requests}
                          </p>
                        )}
                      </div>
                      <div className="flex items-start gap-3">
                        {total > 0 && (
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">
                              {t("kitchen.total")}
                            </p>
                            <p className="text-base font-semibold">
                              {total.toFixed(2)} €
                            </p>
                          </div>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 text-destructive hover:text-destructive print:hidden"
                          aria-label={t("kitchen.deleteOrderNamed").replace(
                            "{name}",
                            r.guest_name ?? "",
                          )}
                          onClick={() => setPendingOrderDelete(r.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {items.length === 0 ? (
                      <p className="text-xs text-muted-foreground italic">
                        {t("kitchen.noOrders")}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {items.map((item) => (
                          <KitchenOrderRow
                            key={item.id}
                            item={item}
                            onChange={(patch) =>
                              updateOrder.mutate({ id: item.id, patch })
                            }
                            onDelete={() => setPendingDelete(item.id)}
                            canEditPrice={canManagePrices}
                            t={t}
                          />
                        ))}
                      </div>
                    )}
                    {items.length > 0 && (
                      <BulkStatusToolbar
                        items={items}
                        onBulk={(ids, status) =>
                          bulkUpdateStatus.mutate({ ids, status })
                        }
                        disabled={bulkUpdateStatus.isPending}
                        t={t}
                      />
                    )}
                    <div className="flex flex-wrap gap-2 print:hidden">
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        onClick={() => addOrder.mutate(r.id)}
                        disabled={addOrder.isPending}
                      >
                        <Plus className="h-4 w-4" />
                        {t("kitchen.addItem")}
                      </Button>
                      {menuItems.length > 0 && (
                        <MenuPicker
                          menuItems={menuItems}
                          onPick={(menuItem) =>
                            addOrderFromMenu.mutate({
                              reservationId: r.id,
                              menuItem,
                            })
                          }
                          t={t}
                        />
                      )}
                    </div>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <AlertDialog
        open={!!pendingDelete}
        onOpenChange={(open) => !open && setPendingDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("kitchen.deleteConfirm")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("kitchen.delete")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingDelete) deleteOrder.mutate(pendingDelete);
                setPendingDelete(null);
              }}
            >
              {t("kitchen.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!pendingOrderDelete}
        onOpenChange={(open) => !open && setPendingOrderDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("kitchen.deleteOrderConfirm")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("kitchen.deleteOrderHint")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingOrderDelete)
                  deleteOrderForReservation.mutate(pendingOrderDelete);
                setPendingOrderDelete(null);
              }}
            >
              {t("kitchen.deleteOrder")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <KitchenMenuManager
        open={menuManagerOpen && canManagePrices}
        onOpenChange={setMenuManagerOpen}
      />
    </div>
  );
};

interface MenuPickerProps {
  menuItems: MenuItem[];
  onPick: (item: MenuItem) => void;
  t: (key: any) => string;
}

interface BulkStatusToolbarProps {
  items: KitchenOrder[];
  onBulk: (ids: string[], status: Status) => void;
  disabled?: boolean;
  t: (key: any) => string;
}

const NEXT_STATUS: Record<Status, Status | null> = {
  received: "preparing",
  preparing: "ready",
  ready: "served",
  served: null,
};

const BulkStatusToolbar = ({
  items,
  onBulk,
  disabled,
  t,
}: BulkStatusToolbarProps) => {
  // For "Advance all": every non-served item moves to its next status.
  // We split into groups by current status, then call onBulk once per group.
  const advanceAll = () => {
    const groups: Record<Status, string[]> = {
      received: [],
      preparing: [],
      ready: [],
      served: [],
    };
    for (const it of items) {
      const next = NEXT_STATUS[it.status];
      if (next) groups[it.status].push(it.id);
    }
    let triggered = 0;
    (Object.keys(groups) as Status[]).forEach((status) => {
      const ids = groups[status];
      const next = NEXT_STATUS[status];
      if (ids.length > 0 && next) {
        triggered += ids.length;
        onBulk(ids, next);
      }
    });
    if (triggered === 0) onBulk([], "served"); // surfaces "nothing to update" toast
  };

  const setAllTo = (status: Status) => {
    const ids = items.filter((it) => it.status !== status).map((it) => it.id);
    onBulk(ids, status);
  };

  const StatusButton = ({
    status,
    label,
  }: {
    status: Status;
    label: string;
  }) => {
    const Icon = STATUS_ICON[status];
    return (
      <Button
        variant="outline"
        size="sm"
        className="gap-1.5 h-8"
        disabled={disabled}
        onClick={() => setAllTo(status)}
      >
        <Icon className="h-3.5 w-3.5" />
        {label}
      </Button>
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-border bg-muted/30 p-2 print:hidden">
      <span className="text-xs font-medium text-muted-foreground mr-1">
        {t("kitchen.bulk.markAll")}:
      </span>
      <Button
        variant="default"
        size="sm"
        className="gap-1.5 h-8"
        disabled={disabled}
        onClick={advanceAll}
      >
        <ChevronRight className="h-3.5 w-3.5" />
        {t("kitchen.bulk.advanceAll")}
      </Button>
      <StatusButton status="preparing" label={t("kitchen.bulk.allPreparing")} />
      <StatusButton status="ready" label={t("kitchen.bulk.allReady")} />
      <StatusButton status="served" label={t("kitchen.bulk.allServed")} />
    </div>
  );
};

const MenuPicker = ({ menuItems, onPick, t }: MenuPickerProps) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="secondary" size="sm" className="gap-1.5">
          <BookOpen className="h-4 w-4" />
          {t("kitchen.menu.pickFromMenu")}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0 w-72" align="start">
        <Command>
          <CommandInput placeholder={t("kitchen.menu.searchPlaceholder")} />
          <CommandList>
            <CommandEmpty>{t("kitchen.menu.empty")}</CommandEmpty>
            <CommandGroup>
              {menuItems.map((item) => {
                const Icon = CATEGORY_ICON[item.category];
                return (
                  <CommandItem
                    key={item.id}
                    value={item.name}
                    onSelect={() => {
                      onPick(item);
                      setOpen(false);
                    }}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <span className="truncate">{item.name}</span>
                    </span>
                    {item.unit_price_eur != null && (
                      <span className="text-xs text-muted-foreground shrink-0">
                        {Number(item.unit_price_eur).toFixed(2)} €
                      </span>
                    )}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

interface RowProps {
  item: KitchenOrder;
  onChange: (patch: Partial<KitchenOrder>) => void;
  onDelete: () => void;
  canEditPrice: boolean;
  t: (key: any) => string;
}

const KitchenOrderRow = ({
  item,
  onChange,
  onDelete,
  canEditPrice,
  t,
}: RowProps) => {
  const [local, setLocal] = useState(item);
  const CategoryIcon = CATEGORY_ICON[local.category];
  const StatusIcon = STATUS_ICON[local.status];

  const commit = (patch: Partial<KitchenOrder>) => {
    setLocal((prev) => ({ ...prev, ...patch }));
    onChange(patch);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start p-2 rounded-md border border-border bg-card/50">
      {/* Item name */}
      <div className="md:col-span-4">
        <Input
          value={local.item_name}
          aria-label={t("kitchen.itemName")}
          placeholder={t("kitchen.itemNamePlaceholder")}
          onChange={(e) => setLocal({ ...local, item_name: e.target.value })}
          onBlur={() => {
            if (local.item_name !== item.item_name)
              commit({ item_name: local.item_name });
          }}
          className="h-9"
        />
      </div>

      {/* Qty */}
      <div className="md:col-span-1">
        <Input
          type="number"
          min={1}
          aria-label={t("kitchen.quantity")}
          value={local.quantity}
          onChange={(e) =>
            setLocal({ ...local, quantity: parseInt(e.target.value) || 1 })
          }
          onBlur={() => {
            if (local.quantity !== item.quantity)
              commit({ quantity: local.quantity });
          }}
          className="h-9"
        />
      </div>

      {/* Category */}
      <div className="md:col-span-2">
        <Select
          value={local.category}
          onValueChange={(v) => commit({ category: v as Category })}
        >
          <SelectTrigger className="h-9" aria-label={t("kitchen.category")}>
            <SelectValue>
              <span className="flex items-center gap-1.5">
                <CategoryIcon className="h-3.5 w-3.5" />
                {t(`kitchen.cat.${local.category}` as any)}
              </span>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="food">{t("kitchen.cat.food")}</SelectItem>
            <SelectItem value="drink">{t("kitchen.cat.drink")}</SelectItem>
            <SelectItem value="other">{t("kitchen.cat.other")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Status */}
      <div className="md:col-span-2">
        <Select
          value={local.status}
          onValueChange={(v) => commit({ status: v as Status })}
        >
          <SelectTrigger
            className={cn("h-9 border", STATUS_BADGE[local.status])}
            aria-label={t("kitchen.status")}
          >
            <SelectValue>
              <span className="flex items-center gap-1.5">
                <StatusIcon className="h-3.5 w-3.5" />
                {t(`kitchen.status.${local.status}` as any)}
              </span>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="received">
              {t("kitchen.status.received")}
            </SelectItem>
            <SelectItem value="preparing">
              {t("kitchen.status.preparing")}
            </SelectItem>
            <SelectItem value="ready">{t("kitchen.status.ready")}</SelectItem>
            <SelectItem value="served">{t("kitchen.status.served")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Unit price */}
      <div className="md:col-span-2">
        <Input
          type="number"
          step="0.01"
          min={0}
          aria-label={t("kitchen.unitPrice")}
          value={local.unit_price_eur ?? ""}
          placeholder="€"
          disabled={!canEditPrice}
          onChange={(e) =>
            setLocal({
              ...local,
              unit_price_eur:
                e.target.value === "" ? null : parseFloat(e.target.value),
            })
          }
          onBlur={() => {
            if (local.unit_price_eur !== item.unit_price_eur) {
              commit({ unit_price_eur: local.unit_price_eur });
            }
          }}
          className="h-9"
        />
      </div>

      {/* Delete */}
      <div className="md:col-span-1 flex md:justify-end print:hidden">
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 text-destructive"
          onClick={onDelete}
          aria-label={t("kitchen.deleteItemNamed").replace(
            "{name}",
            local.item_name?.trim() || t("kitchen.itemName"),
          )}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Notes (full width below) */}
      <div className="md:col-span-12">
        <Textarea
          value={local.notes ?? ""}
          aria-label={t("kitchen.notes")}
          placeholder={t("kitchen.notesPlaceholder")}
          rows={1}
          onChange={(e) => setLocal({ ...local, notes: e.target.value })}
          onBlur={() => {
            if ((local.notes ?? "") !== (item.notes ?? "")) {
              commit({ notes: local.notes });
            }
          }}
          className="min-h-9 text-xs resize-none"
        />
      </div>
    </div>
  );
};

export default KitchenOrdersPanel;
