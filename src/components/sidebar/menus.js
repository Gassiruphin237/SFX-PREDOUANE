export const menuItems = [
    {
        title: "Dashboard",
        icon: "LayoutDashboard",
        path: "/dashboard",
    },
    {
        title: "Constante",
        icon: "Database",
        children: [
            {
                title: "Client",
                path: "/constante/client",
                icon: "User",
            },
            {
                title: "Hscode",
                path: "/constante/hscode",
                icon: "FileText",
            },
            {
                title: "Régime de déclaration",
                path: "/constante/regime-declaration",
                icon: "Clipboard",
            },
        ],
    },
    // {
    //     title: "Conversion",
    //     icon: "Repeat",
    //     children: [
    //         {
    //             title: "Taux de change",
    //             path: "/conversion/taux-change",
    //             icon: "Sliders",
    //         },
    //         {
    //             title: "Devise",
    //             path: "/conversion/devise",
    //             icon: "DollarSign",
    //         },
    //     ],
    // },
      {
        title: "Converssion",
        icon: "Sliders",
        path: "/conversions",
    },
    {
        title: "Dossiers",
        icon: "Folder",
        path: "/dossiers",
    }

];
