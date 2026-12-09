import { getCourses } from '../lib/content.mjs';
import Curriculum from '../components/Curriculum';
export default async function Home() {
  const courses = await getCourses();
  return (
    <>
      <Curriculum courses={courses} />
    </>
  );
}
