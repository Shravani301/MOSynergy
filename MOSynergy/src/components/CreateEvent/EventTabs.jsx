import CustomButton from "../custom/CustomButton";

export default function EventTabs({ activeTab, setActiveTab, tabs }) {
  return (
    <div
      className="flex w-full h-12 p-1 bg-primary-moSlightGrey items-center 
      justify-center rounded-md overflow-hidden border border-primary-mogrey"
    >
      {tabs.map(({ id, label }, index) => (
        <div className="flex items-center flex-1" key={id}>
          <CustomButton
            handleClick={() => setActiveTab(id)}
            label={label}
            btnWidth="w-full"
            btnHeight="h-10"
            btnBorderRadius="rounded-lg"
            bgClr={activeTab === id ? "bg-black" : "bg-primary-moSlightGrey"}
            txtClr={activeTab === id ? "text-white" : "text-black"}
            fontWeight="font-semibold"
            textSize="text-sm"
          />
          {index < tabs.length - 1 && (
            <div className="w-[1px] h-6 bg-primary-mogrey"></div>
          )}
        </div>
      ))}
    </div>
  );
}
