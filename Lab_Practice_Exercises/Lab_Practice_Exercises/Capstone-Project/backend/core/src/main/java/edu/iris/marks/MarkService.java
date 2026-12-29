package edu.iris.marks;

@org.springframework.stereotype.Service
public class MarkService {

  final MarkRepository repo;

  public MarkService(MarkRepository repo) {
    this.repo = repo;
  }

  public Mark get(Long id) {
    return repo.findById(id).orElseThrow();
  }

  public Mark save(Long id, Mark item) {
    if (id != null) get(id);
    item.id = id;
    return repo.save(item);
  }

  public void delete(Long id) {
    get(id);
    repo.deleteById(id);
  }

  public java.util.List<Mark> list() {
    return repo.findAll();
  }
}
