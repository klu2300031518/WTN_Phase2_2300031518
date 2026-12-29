package edu.iris.course;

@org.springframework.stereotype.Service
public class CourseService {

  final CourseRepository repo;

  public CourseService(CourseRepository repo) {
    this.repo = repo;
  }

  public Course get(Long id) {
    return repo.findById(id).orElseThrow();
  }

  public Course save(Long id, Course item) {
    if (id != null) get(id);
    item.id = id;
    return repo.save(item);
  }

  public void delete(Long id) {
    get(id);
    repo.deleteById(id);
  }

  public java.util.List<Course> list() {
    return repo.findAll();
  }
}
