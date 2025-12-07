import { useState } from "react";
import { Check, ChevronsUpDown, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface CompanySwitcherProps {
  selectedCompanyId?: number;
  onCompanyChange?: (companyId: number) => void;
}

export function CompanySwitcher({ selectedCompanyId, onCompanyChange }: CompanySwitcherProps) {
  const [open, setOpen] = useState(false);
  
  const { data: companies = [], isLoading } = useQuery({
    queryKey: ["companies"],
    queryFn: api.companies.getAll,
  });

  const selectedCompany = companies.find(c => c.id === selectedCompanyId);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between bg-card text-foreground border-border hover:bg-accent hover:text-accent-foreground h-12 px-4 text-base font-medium shadow-sm transition-all"
          data-testid="company-switcher"
        >
          <div className="flex items-center gap-2 truncate">
            <div className="bg-primary/10 p-1.5 rounded text-primary">
              <Building2 className="h-4 w-4" />
            </div>
            {isLoading ? "Cargando..." : (selectedCompany?.name || "Seleccionar Empresa...")}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0">
        <Command>
          <CommandInput placeholder="Buscar empresa..." />
          <CommandList>
            <CommandEmpty>No se encontró empresa.</CommandEmpty>
            <CommandGroup>
              {companies.map((company) => (
                <CommandItem
                  key={company.id}
                  value={company.id.toString()}
                  onSelect={() => {
                    onCompanyChange?.(company.id);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      selectedCompanyId === company.id ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {company.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
