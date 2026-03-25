sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (Controller, JSONModel, MessageToast, MessageBox) {
    "use strict";

    return Controller.extend("projectmonitor.controller.ProjectDetail", {
        onInit: function () {
            this.oOwnerComponent = this.getOwnerComponent();
            this.oRouter = this.oOwnerComponent.getRouter();
            
            // Access the viewState model
            this.oViewStateModel = this.oOwnerComponent.getModel("viewState");

            // Safety check: Initialize model if it doesn't exist
            if (!this.oViewStateModel) {
                this.oViewStateModel = new JSONModel({
                    isEditable: false
                });
                this.oOwnerComponent.setModel(this.oViewStateModel, "viewState");
            } else {
                this.oViewStateModel.setProperty("/isEditable", false);
            }

            this.oRouter.getRoute("projectdetail").attachPatternMatched(this._onObjectMatched, this);
        },

        _onObjectMatched: function (oEvent) {
            // Reset edit mode and footer when switching projects
            this.oViewStateModel.setProperty("/isEditable", false);
            
            var oObjectPage = this.getView().byId("idProjectObjectPageLayout");
            if (oObjectPage) {
                oObjectPage.setShowFooter(false);
            }

            // Reset ToggleButton state
            var oEditBtn = this.getView().byId("idEditProjectToggleButton");
            if (oEditBtn) {
                oEditBtn.setPressed(false);
            }

            this._projectId = oEvent.getParameter("arguments").projectId;

            this.getView().bindElement({
                path: "/Nodes(" + this._projectId + ")",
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
            var oObjectPage = this.getView().byId("idProjectObjectPageLayout");

            // Show/Hide Footer
            if (oObjectPage) {
                oObjectPage.setShowFooter(bPressed);
            }

            // Enable/Disable Form Fields via Model
            this.oViewStateModel.setProperty("/isEditable", bPressed);
        },

        onSaveButtonPress: function () {
            const oView = this.getView();
            const oModel = oView.getModel();

            // 1. Force focus out to capture the last typed character
            if (document.activeElement && document.activeElement.blur) {
                document.activeElement.blur();
            }

            // 2. Sync UI changes to the model
            oModel.updateBindings(true);

            // 3. Check for pending changes
            if (oModel.hasPendingChanges()) {
                oView.setBusy(true);

                oModel.submitChanges({
                    success: function (oData) {
                        oView.setBusy(false);

                        // Batch error handling for MockServer
                        if (oData && oData.__batchResponses && oData.__batchResponses[0].message) {
                            MessageBox.error("Error saving changes: " + oData.__batchResponses[0].message);
                            return;
                        }

                        MessageToast.show("Project saved successfully");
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

         _resetEditMode: function () {
            const oView = this.getView();
            this.oViewStateModel.setProperty("/isEditable", false);
            oView.byId("idProjectObjectPageLayout").setShowFooter(false);
            oView.byId("idEditProjectToggleButton").setPressed(false);
        },

        onCancelButtonPress: function () {
            var oObjectPage = this.getView().byId("idProjectObjectPageLayout");
            var oEditBtn = this.getView().byId("idEditProjectToggleButton");

            // 1. Hide footer and disable editing
            if (oObjectPage) {
                oObjectPage.setShowFooter(false);
            }
            this.oViewStateModel.setProperty("/isEditable", false);

            // 2. Untoggle the Edit button
            if (oEditBtn) {
                oEditBtn.setPressed(false);
            }

            // 3. Reset pending changes in the OData model
            var oModel = this.getView().getModel();
            if (oModel && oModel.hasPendingChanges()) {
                oModel.resetChanges();
            }
        },

        handleFullScreen: function () {
            var sNextLayout = this.oViewStateModel.getProperty("/actionButtonsInfo/midColumn/fullScreen");
            this.oRouter.navTo("projectdetail", { 
                layout: sNextLayout, 
                projectId: this._projectId 
            });
        },

        handleExitFullScreen: function () {
            var sNextLayout = this.oViewStateModel.getProperty("/actionButtonsInfo/midColumn/exitFullScreen");
            this.oRouter.navTo("projectdetail", { 
                layout: sNextLayout, 
                projectId: this._projectId 
            });
        },

        handleClose: function () {
            var sNextLayout = this.oViewStateModel.getProperty("/actionButtonsInfo/midColumn/closeColumn");
            this.oRouter.navTo("master", { 
                layout: sNextLayout 
            });
        },

        onExit: function () {
            this.oRouter.getRoute("projectdetail").detachPatternMatched(this._onObjectMatched, this);
        }
    });
});