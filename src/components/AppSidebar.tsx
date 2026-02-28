import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from '@/components/ui/sidebar';
import {
  BarChart3,
  Target,
  ClipboardList,
  Calendar,
  Activity,
  BookOpen,
  Apple,
  Trophy,
  Database,
} from 'lucide-react';

interface AppSidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const navItems = [
  { value: 'summary', label: 'Overview', icon: BarChart3 },
  { value: 'habits', label: 'Habits', icon: Target },
  { value: 'checklist', label: 'Tasks', icon: ClipboardList },
  { value: 'calendar', label: 'Calendar', icon: Calendar },
  { value: 'athletic', label: 'Athletic', icon: Activity },
  { value: 'reading', label: 'Reading', icon: BookOpen },
  { value: 'nutrition', label: 'Nutrition', icon: Apple },
  { value: 'identity', label: 'Identity', icon: Trophy },
];

const utilityItems = [
  { value: 'data', label: 'Data', icon: Database },
];

export const AppSidebar = ({ activeSection, onSectionChange }: AppSidebarProps) => {
  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="px-4 py-5">
        <div className="flex items-center gap-2.5 group-data-[collapsible=icon]:justify-center">
          <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center shrink-0">
            <Activity className="w-3.5 h-3.5 text-primary-foreground" strokeWidth={2} />
          </div>
          <div className="group-data-[collapsible=icon]:hidden">
            <p className="font-display text-lg leading-tight tracking-tight">Momentum</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-widest font-medium text-muted-foreground/70 px-3">
            Dashboard
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.value}>
                  <SidebarMenuButton
                    isActive={activeSection === item.value}
                    onClick={() => onSectionChange(item.value)}
                    tooltip={item.label}
                    className="h-9 gap-2.5 text-[13px] font-medium rounded-md"
                  >
                    <item.icon className="w-4 h-4" strokeWidth={1.75} />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-widest font-medium text-muted-foreground/70 px-3">
            System
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {utilityItems.map((item) => (
                <SidebarMenuItem key={item.value}>
                  <SidebarMenuButton
                    isActive={activeSection === item.value}
                    onClick={() => onSectionChange(item.value)}
                    tooltip={item.label}
                    className="h-9 gap-2.5 text-[13px] font-medium rounded-md"
                  >
                    <item.icon className="w-4 h-4" strokeWidth={1.75} />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="px-4 py-3 group-data-[collapsible=icon]:px-2">
        <p className="text-[10px] text-muted-foreground/50 tracking-wide group-data-[collapsible=icon]:hidden">
          Performance analytics
        </p>
      </SidebarFooter>
    </Sidebar>
  );
};
