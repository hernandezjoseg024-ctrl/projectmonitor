sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (Controller, JSONModel, MessageToast, MessageBox) {
    "use strict";

    return Controller.extend("projectmonitor.controller.CustomizingDetail", {
        onInit: function () {
            this.oOwnerComponent = this.getOwnerComponent();
            this.oRouter = this.oOwnerComponent.getRouter();
            
            // Access the viewState model for UI properties
            this.oViewStateModel = this.oOwnerComponent.getModel("viewState");

            // Attach to the route "customizingdetail"
            this.oRouter.getRoute("customizingdetail").attachPatternMatched(this._onObjectMatched, this);
        },

        _onObjectMatched: function (oEvent) {
            // Reset UI state
            this.oViewStateModel.setProperty("/isEditable", false);
            
            var oObjectPage = this.getView().byId("idCustomizingObjectPageLayout");
            if (oObjectPage) {
                oObjectPage.setShowFooter(false);
            }

            var oEditBtn = this.getView().byId("idEditCustomizingToggleButton");
            if (oEditBtn) {
                oEditBtn.setPressed(false);
            }

            // Get ID from URL parameters
            this._customizingId = oEvent.getParameter("arguments").customizingId;

            // Bind the view to the specific OData node
            this.getView().bindElement({
                path: "/Nodes(" + this._customizingId + ")",
                events: {
                    dataRequested: function () {
                        this.getView().setBusy(true);
                    }.bind(this),
                    dataReceived: function () {
                        this.getView().setBusy(false);
                    }.bind(this)
                }
            });
        },

        onEditToggleButtonPress: function (oEvent) {
            var bPressed = oEvent.getParameter("pressed");
            var oObjectPage = this.getView().byId("idCustomizingObjectPageLayout");

            if (oObjectPage) {
                oObjectPage.setShowFooter(bPressed);
            }

            this.oViewStateModel.setProperty("/isEditable", bPressed);
        },

        onSaveButtonPress: function () {
            const oView = this.getView();
            const oModel = oView.getModel();

            if (document.activeElement && document.activeElement.blur) {
                document.activeElement.blur();
            }

            oModel.updateBindings(true);

            if (oModel.hasPendingChanges()) {
                oView.setBusy(true);

                oModel.submitChanges({
                    success: function (oData) {
                        oView.setBusy(false);
                        if (oData && oData.__batchResponses && oData.__batchResponses[0].message) {
                            MessageBox.error("Error: " + oData.__batchResponses[0].message);
                            return;
                        }
                        MessageToast.show("Changes saved successfully");
                        this._resetEditMode();
                    }.bind(this),
                    error: function (oError) {
                        oView.setBusy(false);
                        MessageBox.error("Technical error: " + oError.message);
                    }.bind(this)
                });
            } else {
                MessageToast.show("No changes detected");
                this._resetEditMode();
            }
        },

        onCancelButtonPress: function () {
            this._resetEditMode();
            var oModel = this.getView().getModel();
            if (oModel && oModel.hasPendingChanges()) {
                oModel.resetChanges();
            }
        },

        _resetEditMode: function () {
            this.oViewStateModel.setProperty("/isEditable", false);
            var oObjectPage = this.getView().byId("idCustomizingObjectPageLayout");
            if (oObjectPage) {
                oObjectPage.setShowFooter(false);
            }
            var oEditBtn = this.getView().byId("idEditCustomizingToggleButton");
            if (oEditBtn) {
                oEditBtn.setPressed(false);
            }
        },

        handleFullScreen: function () {
            var sNextLayout = this.oViewStateModel.getProperty("/actionButtonsInfo/midColumn/fullScreen");
            this.oRouter.navTo("customizingdetail", { 
                layout: sNextLayout, 
                customizingId: this._customizingId 
            });
        },

        handleExitFullScreen: function () {
            var sNextLayout = this.oViewStateModel.getProperty("/actionButtonsInfo/midColumn/exitFullScreen");
            this.oRouter.navTo("customizingdetail", { 
                layout: sNextLayout, 
                customizingId: this._customizingId 
            });
        },

        handleClose: function () {
            var sNextLayout = this.oViewStateModel.getProperty("/actionButtonsInfo/midColumn/closeColumn");
            this.oRouter.navTo("master", { 
                layout: sNextLayout 
            });
        },

        onExit: function () {
            this.oRouter.getRoute("customizingdetail").detachPatternMatched(this._onObjectMatched, this);
        }
    });
});