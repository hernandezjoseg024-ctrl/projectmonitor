sap.ui.define([
    "sap/ui/core/mvc/Controller"
], function (Controller) {
    "use strict";

    return Controller.extend("projectmonitor.controller.Master", {

        onInit: function () {
            // Get the router from the component
            this.oRouter = this.getOwnerComponent().getRouter();
        },

        onTreeTableRowSelectionChange: function (oEvent) {
            // 1. Get the selected index from the event
            var iIndex = oEvent.getParameter("rowIndex");
            if (iIndex === -1) {
                return;
            }

            // 2. Get the specific row data
            var oTable = oEvent.getSource();
            var oContext = oTable.getContextByIndex(iIndex);
            var oNode = oContext.getObject();

            // 3. variables for navigation
            var iLevel = oNode.HierarchyLevel;
            var sId = oNode.NodeID;
            var sRoute = "";
            var oParameters = {
                layout: "TwoColumnsMidExpanded"
            };

            // 4. Logic (Project -> Product -> Add-on -> Customizing)
            if (iLevel === 0) {
                sRoute = "projectdetail";
                oParameters.projectId = sId;                
            } else if (iLevel === 1) {
                sRoute = "productdetail";
                oParameters.productId = sId;
            } else if (iLevel === 2) {
                sRoute = "addondetail";
                oParameters.addonId = sId;
            } else if (iLevel === 3) {
                sRoute = "customizingdetail";
                oParameters.customizingId = sId;
            }

            // 5. Navigate to the selected route
            if (sRoute !== "") {
                console.log("Navigating to route:", sRoute, "with ID:", sId);
                this.oRouter.navTo(sRoute, oParameters);
            }
        }
    });
});