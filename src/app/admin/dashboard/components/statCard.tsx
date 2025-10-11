interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
}

const StatCard = ({ title, value, icon }: StatCardProps) => {
  return (
    <div className="flex items-center rounded-xl border border-primary/10 dark:border-secondary/10 bg-secondary dark:bg-primary p-6">
      <div className="mr-4 rounded-full bg-accent/20 p-3">
        <span className="material-symbols-outlined text-accent">{icon}</span>
      </div>
      <div>
        <h3 className="text-base font-medium">{title}</h3>
        <p className="mt-1 text-3xl font-bold">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;
