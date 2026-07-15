import { AppRouter } from "./AppRouter";
import { MainLayout } from "./layouts/MainLayout/MainLayout";

function App() {
  return (
    <MainLayout>
      <AppRouter />
    </MainLayout>
  );
}

export default App;
